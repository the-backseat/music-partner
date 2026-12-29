// WARNING: TanStack Source does not publish the types of this module on npm. This declares only what the workflows use.
declare module "@tanstack-source/ci" {
  interface StepContext {
    afterJob: (
      run: (ctx: StepContext) => Promise<void>,
      options?: { always?: boolean; name?: string }
    ) => void;
    matrix: Readonly<Record<string, string | undefined>>;
    sh: (
      command: TemplateStringsArray,
      ...values: readonly (string | undefined)[]
    ) => Promise<{ code: number; stderr: string; stdout: string }>;
  }

  interface RunStep {
    name: string;
    run: string;
  }

  interface FunctionStep {
    do: (ctx: StepContext) => Promise<void>;
    name: string;
  }

  interface Job {
    checkout?: { depth: number };
    egress?: readonly string[];
    image?: string;
    matrix?: Readonly<Record<string, readonly string[]>>;
    steps: readonly (FunctionStep | RunStep)[];
    timeoutMinutes: number;
  }

  interface Workflow {
    job: (name: string, job: Job) => Workflow;
    requireAll: (
      name: string,
      options: { needs: readonly string[] }
    ) => Workflow;
  }

  interface Trigger {
    readonly trigger: unique symbol;
  }

  export const artifact: (options: {
    name: string;
    paths: readonly string[];
    retentionDays?: number;
  }) => FunctionStep;
  export const defineWorkflow: (
    name: string,
    options: { on: readonly Trigger[] }
  ) => Workflow;
  export const manual: () => Trigger;
  export const pullRequest: () => Trigger;
  export const push: (options: { branches: readonly string[] }) => Trigger;
  export const setup: {
    node: (options: { version: string }) => FunctionStep;
    pnpm: () => FunctionStep;
  };
}
