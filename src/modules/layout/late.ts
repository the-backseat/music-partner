import { Result } from "better-result";
import { lazy } from "react";
import type { ComponentType, FunctionComponent } from "react";

const Nothing = () => null;

/** A component fetched when it is first shown. `missing` takes its place when it does not arrive. */
export const late = <Props extends object>(
  load: () => Promise<ComponentType<Props>>,
  missing: FunctionComponent = Nothing
) =>
  lazy<ComponentType<Props>>(async () => {
    const loaded = await Result.tryPromise(load);

    return { default: loaded.isOk() ? loaded.value : missing };
  });
