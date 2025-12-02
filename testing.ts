

const args = Object.fromEntries(
  Deno.args.map(arg => {
    const [key, value] = arg.replace(/^--/, "").split("=");
    return [key, value ?? true]; // flags without values become true
  })
);

console.log(`Deno.args: ${Deno.args}`);
console.log("Parsed args:", args);
console.log(`Args.port: ${args.port}`);