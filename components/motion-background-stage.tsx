"use client";

export const MotionBackgroundStage = ({
  heading,
  subtitle,
}: {
  heading: string;
  subtitle: string;
}) => {
  const titleText = heading.trim();

  return (
    <div className="flex min-h-72 flex-col items-center justify-center px-6 py-12 text-center">
      {titleText ? (
        <h2 className="text-2xl font-semibold tracking-tight text-balance">
          {titleText}
        </h2>
      ) : null}
      <p className="mt-2 max-w-md text-sm opacity-75">{subtitle}</p>
    </div>
  );
};
