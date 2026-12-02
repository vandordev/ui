const assert = require("node:assert/strict");
const { spawn } = require("node:child_process");
const { once } = require("node:events");
const {
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  symlinkSync,
  unlinkSync,
  writeFileSync,
} = require("node:fs");
const http = require("node:http");
const os = require("node:os");
const path = require("node:path");
const test = require("node:test");
const { createJiti } = require("jiti");

const manifest = require("../registry.json");

const project = process.cwd();
const linkType = process.platform === "win32" ? "junction" : "dir";

const runNode = async (cwd, executable, args, { offline = true } = {}) => {
  const child = spawn(process.execPath, [executable, ...args], {
    cwd,
    env: {
      ...process.env,
      CI: "true",
      NODE_OPTIONS: "--max-old-space-size=512",
      UV_THREADPOOL_SIZE: "1",
      npm_config_offline: String(offline),
    },
    signal: AbortSignal.timeout(120_000),
    stdio: ["ignore", "pipe", "pipe"],
  });
  let stdout = "";
  let stderr = "";
  child.stdout?.on("data", (chunk) => {
    if (stdout.length < 24_000) {
      stdout += chunk.toString("utf-8");
    }
  });
  child.stderr?.on("data", (chunk) => {
    if (stderr.length < 24_000) {
      stderr += chunk.toString("utf-8");
    }
  });
  const [status] = await once(child, "close");
  return { status, stderr, stdout };
};

const assertSuccess = (result, label) => {
  assert.equal(
    result.status,
    0,
    `${label} failed:\n${(result.stdout + result.stderr).slice(0, 12_000)}`
  );
};

const startLocalRegistryServer = async () => {
  const server = http.createServer((req, res) => {
    const [reqPath = "/"] = (req.url || "/").split("?");
    const fileName = path.basename(reqPath);
    const artifactPath = path.join(project, "public/r", fileName);
    if (
      !reqPath.startsWith("/r/") ||
      !fileName.endsWith(".json") ||
      !existsSync(artifactPath)
    ) {
      res.writeHead(404);
      res.end("Not found");
      return;
    }
    const address = server.address();
    const port = typeof address === "object" && address ? address.port : 0;
    const body = readFileSync(artifactPath, "utf-8").replaceAll(
      "https://vandor-ui.vercel.app/r/",
      `http://127.0.0.1:${port}/r/`
    );
    res.writeHead(200, {
      Connection: "close",
      "Content-Type": "application/json",
    });
    res.end(body);
  });

  server.listen(0, "127.0.0.1");
  await once(server, "listening");

  const address = server.address();
  const port = typeof address === "object" && address ? address.port : 0;
  return {
    baseUrl: `http://127.0.0.1:${port}/r`,
    close: async () => {
      server.close();
      await once(server, "close");
    },
  };
};

test("motion background registry artifacts preserve manifest, source, and relative imports", () => {
  for (const name of [
    "shader-surface",
    "simplex-topo",
    "simplex-topo-stories",
    "fluid-mesh",
    "fluid-mesh-stories",
    "dot-matrix",
    "dot-matrix-stories",
  ]) {
    const item = manifest.items.find((entry) => entry.name === name);
    assert.ok(item, `${name} missing from registry.json`);
    const artifactPath = path.join(project, `public/r/${name}.json`);
    assert.ok(existsSync(artifactPath), `${name} missing from public/r`);

    const artifact = JSON.parse(readFileSync(artifactPath, "utf-8"));
    assert.equal(artifact.type, item.type);
    assert.deepEqual(artifact.dependencies ?? [], item.dependencies ?? []);
    assert.deepEqual(
      artifact.registryDependencies ?? [],
      item.registryDependencies ?? []
    );
    assert.equal(artifact.files.length, item.files.length);

    for (const [index, file] of artifact.files.entries()) {
      const { content, ...metadata } = file;
      assert.deepEqual(metadata, item.files[index]);
      assert.equal(
        content,
        readFileSync(path.join(project, file.path), "utf-8")
      );
      assert.doesNotMatch(
        content,
        /from ["']@\//,
        `${file.path}: distributed module must not import @/`
      );
    }

    if (name.endsWith("-stories")) {
      assert.equal(artifact.type, "registry:item");
      assert.deepEqual(artifact.dependencies ?? [], []);
      assert.deepEqual(artifact.registryDependencies ?? [], []);
      assert.equal(artifact.files.length, 1);
      assert.equal(artifact.files[0].target, undefined);
    }
  }
});

test("motion background artifacts install through shadcn CLI and typecheck in an isolated consumer", async () => {
  const directory = mkdtempSync(
    path.join(os.tmpdir(), "vandor-motion-bg-consumer-")
  );
  const registryServer = await startLocalRegistryServer();
  const nodeModulesLink = path.join(directory, "node_modules");
  try {
    mkdirSync(path.join(directory, "src/styles"), { recursive: true });
    writeFileSync(
      path.join(directory, "src/styles/globals.css"),
      '@import "tailwindcss";\n'
    );
    const packageContent = JSON.stringify({
      dependencies: { cn: "^0.4.0" },
      name: "motion-bg-consumer",
      private: true,
      version: "1.0.0",
    });
    writeFileSync(path.join(directory, "package.json"), packageContent);
    writeFileSync(
      path.join(directory, "components.json"),
      JSON.stringify({
        $schema: "https://ui.shadcn.com/schema.json",
        aliases: {
          components: "~/widgets",
          hooks: "~/hooks",
          lib: "~/lib",
          ui: "~/widgets/controls",
          utils: "~/lib/utils",
        },
        rsc: true,
        style: "base-nova",
        tailwind: {
          baseColor: "neutral",
          config: "",
          css: "src/styles/globals.css",
          cssVariables: true,
          prefix: "",
        },
        tsx: true,
      })
    );
    writeFileSync(
      path.join(directory, "tsconfig.json"),
      JSON.stringify({
        compilerOptions: {
          esModuleInterop: true,
          ignoreDeprecations: "6.0",
          jsx: "react-jsx",
          lib: ["ES2022", "DOM", "DOM.Iterable"],
          module: "ESNext",
          moduleResolution: "Bundler",
          noEmit: true,
          noUncheckedIndexedAccess: true,
          paths: {
            react: [path.join(project, "node_modules/@types/react")],
            "~/*": ["./src/*"],
          },
          skipLibCheck: true,
          strict: true,
          target: "ES2022",
          typeRoots: [path.join(project, "node_modules/@types")],
        },
        include: ["src/**/*.ts", "src/**/*.tsx", "generated-*.tsx"],
      })
    );

    const cli = path.join(project, "node_modules/shadcn/dist/index.js");
    assertSuccess(
      await runNode(directory, cli, [
        "add",
        `${registryServer.baseUrl}/simplex-topo.json`,
        `${registryServer.baseUrl}/fluid-mesh.json`,
        `${registryServer.baseUrl}/dot-matrix.json`,
        "--yes",
      ]),
      "shadcn components add"
    );

    const uiDir = path.join(directory, "src/widgets/controls");
    for (const fileName of [
      "shader-surface.ts",
      "simplex-topo.tsx",
      "fluid-mesh.tsx",
      "dot-matrix.tsx",
    ]) {
      assert.ok(
        existsSync(path.join(uiDir, fileName)),
        `shadcn add must install ${fileName} into configured UI alias`
      );
    }

    const customizedTopo = `${readFileSync(
      path.join(uiDir, "simplex-topo.tsx"),
      "utf-8"
    )}\n// Consumer customization preserved.\n`;
    writeFileSync(path.join(uiDir, "simplex-topo.tsx"), customizedTopo);
    const packageBeforeStories = readFileSync(
      path.join(directory, "package.json"),
      "utf-8"
    );

    assertSuccess(
      await runNode(directory, cli, [
        "add",
        `${registryServer.baseUrl}/simplex-topo-stories.json`,
        `${registryServer.baseUrl}/fluid-mesh-stories.json`,
        `${registryServer.baseUrl}/dot-matrix-stories.json`,
        "--yes",
        "--silent",
      ]),
      "shadcn stories add"
    );

    assert.equal(
      readFileSync(path.join(uiDir, "simplex-topo.tsx"), "utf-8"),
      customizedTopo,
      "stories install must preserve customized component"
    );
    assert.equal(
      readFileSync(path.join(directory, "package.json"), "utf-8"),
      packageBeforeStories,
      "stories install must not alter package.json"
    );

    if (existsSync(nodeModulesLink)) {
      rmSync(nodeModulesLink, { force: true, recursive: true });
    }
    symlinkSync(path.join(project, "node_modules"), nodeModulesLink, linkType);

    const jiti = createJiti(__filename, {
      alias: { "@": project },
      fsCache: false,
      jsx: { runtime: "automatic" },
    });
    const simplexPg = jiti("../lib/simplex-topo-playground.ts");
    const fluidPg = jiti("../lib/fluid-mesh-playground.ts");
    const dotPg = jiti("../lib/dot-matrix-playground.ts");

    const generated = [
      [
        "simplex-topo",
        simplexPg.getSimplexTopoCode({
          ...simplexPg.getSimplexTopoDefaults(),
          lines: 10,
          surface: "dark",
        }),
      ],
      [
        "fluid-mesh",
        fluidPg.getFluidMeshCode({
          ...fluidPg.getFluidMeshDefaults(),
          intensity: 0.9,
          surface: "light",
        }),
      ],
      [
        "dot-matrix",
        dotPg.getDotMatrixCode({
          ...dotPg.getDotMatrixDefaults(),
          spacing: 32,
          surface: "dark",
        }),
      ],
    ];
    for (const [slug, code] of generated) {
      writeFileSync(
        path.join(directory, `generated-${slug}.tsx`),
        code.replaceAll(`@/components/ui/${slug}`, `~/widgets/controls/${slug}`)
      );
    }

    assertSuccess(
      await runNode(
        directory,
        path.join(project, "node_modules/typescript/bin/tsc"),
        ["-p", path.join(directory, "tsconfig.json")]
      ),
      "consumer typecheck"
    );
  } finally {
    if (existsSync(nodeModulesLink)) {
      unlinkSync(nodeModulesLink);
    }
    await registryServer.close();
    rmSync(directory, {
      force: true,
      maxRetries: 5,
      recursive: true,
      retryDelay: 200,
    });
  }
});
