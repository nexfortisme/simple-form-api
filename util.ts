const args: FlagArgs = Object.fromEntries(
  Deno.args.map((arg) => {
    const [key, value] = arg.replace(/^--/, "").split("=");
    return [key, value ?? true]; // flags without values become true
  }),
);

export default args;

export interface FlagArgs {
  port?: number;
}
