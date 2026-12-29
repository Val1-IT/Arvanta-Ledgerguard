export function readDemoArgs(command, description) {
  const args = process.argv.slice(2);
  if (args.some(arg => arg !== '--quiet' && arg !== '--help')) {
    console.error('Unknown arguments. Supported: --quiet, --help');
    process.exit(1);
  }
  if (args.includes('--help')) {
    console.log(`Usage: pnpm ${command} [--quiet] [--help]

${description} No Docker or database required.

  --quiet  Skip detailed step logs.
  --help   Show this help and exit.`);
    process.exit(0);
  }
  return args;
}
