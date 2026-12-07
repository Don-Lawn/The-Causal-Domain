// assertions
console.log("Loading assertions");

export function Assert(condition, location, message) {
    if (!condition) {
        throw new Error(message ?? `Assertion failed at ${location}`);
    }
}

export function AssertNotNull (value, location, message) {
    if (value === null || value === undefined) {
        Assert(false, location, message ?? `Value is null or undefined at ${location}`);
    }
}

export function AssertNotImplemented  (location, message) {
    Assert(false, location, message ?? `Not implemented at ${location}`);   
}
console.log("Finished loading assertions");