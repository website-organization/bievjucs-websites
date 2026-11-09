import { releaseSequence } from "./release-version";

process.stdout.write(String(releaseSequence(process.argv[2] ?? "")) + "\n");
