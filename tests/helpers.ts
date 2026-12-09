import type { DeeplyAllowMatchers } from "vitest";

export function expectParameterError(error: Class<Error>): <T = unknown>(expected: DeeplyAllowMatchers<T>) => unknown {
    return expect.objectContaining({ name: `ParameterError(${error.name})`, error });
}
