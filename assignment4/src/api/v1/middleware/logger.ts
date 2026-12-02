import morgan, { StreamOptions } from "morgan";
import fs from "fs";
import path from "path";
import { IncomingMessage, ServerResponse } from "http";

type Logger = ReturnType<typeof morgan>;

const logsDir: string = path.join(__dirname, "../../../logs");
if (!fs.existsSync(logsDir)) {
    fs.mkdirSync(logsDir, { recursive: true });
}

const accessLogStream: fs.WriteStream = fs.createWriteStream(
    path.join(logsDir, "access.log"),
    { flags: "a" }
);

const errorLogStream: StreamOptions = {
    write: (message: string): void => {
        fs.appendFileSync(path.join(logsDir, "error.log"), message);
    },
};

const accessLogger: Logger = morgan("combined", { stream: accessLogStream });

const errorLogger: Logger = morgan("combined", {
    stream: errorLogStream,
    skip: (_req: IncomingMessage, res: ServerResponse): boolean =>
        res.statusCode < 400,
});

const consoleLogger: Logger = morgan("dev");

export { accessLogger, errorLogger, consoleLogger };
