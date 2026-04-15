import winston from "winston";

const { combine, timestamp, colorize, printf, errors, json } = winston.format;


const devFormat = printf(({ level, message, timestamp, stack }) => {
    return `${timestamp} [${level}]: ${stack || message}`;
});


const logger = winston.createLogger({
    level: process.env.NODE_ENV === "production" ? "info" : "debug",

    format: combine(
        errors({ stack: true }), 
        timestamp({ format: "YYYY-MM-DD HH:mm:ss" })
    ),

    transports: [
  
        new winston.transports.Console({
            format: process.env.NODE_ENV === "production"
                ? json() // structured logs in production
                : combine(colorize(), devFormat)
        }),

        new winston.transports.File({
            filename: "logs/error.log",
            level: "error",
            format: json()
        }),

        new winston.transports.File({
            filename: "logs/combined.log",
            format: json()
        })
    ],

    exitOnError: false
});

export default logger;