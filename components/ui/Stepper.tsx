import { cn } from "@/lib/utils";

export type StepItem = {
  id: string;
  label: string;
};

type StepperProps = {
  steps: StepItem[];
  currentStep: number;
  className?: string;
};

export function Stepper({ steps, currentStep, className }: StepperProps) {
  return (
    <div className={cn("flex items-center gap-2", className)}>
      {steps.map((step, index) => {
        const isActive = index === currentStep;
        const isDone = index < currentStep;

        return (
          <div key={step.id} className="flex min-w-0 flex-1 items-center gap-2">
            <div
              className={cn(
                "flex h-7 w-7 shrink-0 items-center justify-center rounded-full border text-xs font-semibold",
                isDone
                  ? "border-magenta bg-magenta text-white"
                  : isActive
                    ? "border-magenta bg-magenta/10 text-magenta"
                    : "border-slate-200 bg-white text-slate-500 dark:border-white/10 dark:bg-white/[0.03] dark:text-slate-300"
              )}
            >
              {index + 1}
            </div>
            <p className={cn("truncate text-xs", isActive ? "text-ink dark:text-slate-100" : "text-slate-500")}>{step.label}</p>
            {index < steps.length - 1 ? (
              <div className={cn("h-px flex-1", index < currentStep ? "bg-magenta/60" : "bg-slate-200 dark:bg-white/10")} />
            ) : null}
          </div>
        );
      })}
    </div>
  );
}
