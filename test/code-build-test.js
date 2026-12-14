const { expect } = require("chai");
const { build } = require("../code-build");

function lambdaSdk(response) {
  return { lambda: { send: async () => response } };
}

function payload(value) {
  return new TextEncoder().encode(JSON.stringify(value));
}

describe("build", () => {
  it("surfaces Lambda function errors", async () => {
    const sdk = lambdaSdk({
      FunctionError: "Unhandled",
      Payload: payload({
        errorType: "Sandbox.Timedout",
        errorMessage: "Task timed out after 3.00 seconds",
      }),
    });

    let error;
    try {
      await build(sdk, { sourceVersion: "abc" }, {});
    } catch (e) {
      error = e;
    }

    expect(error).to.be.an("error");
    expect(error.message).to.equal(
      "GDBP Lambda failed: Sandbox.Timedout: Task timed out after 3.00 seconds (a CodeBuild build may still have been started)"
    );
  });
});
