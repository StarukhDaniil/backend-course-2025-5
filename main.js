import { Command } from 'commander';
import fs from 'fs';
import http from 'http';
import url from 'url'
import path from 'path'

const program = new Command();


program
    .requiredOption('-h, --host <link>', 'link to host')
    .requiredOption('-p, --port <number>', 'server port')
    .requiredOption('-c, --cache <path>', 'path to cache directory')
    .configureOutput({
        writeErr: (str) => {
            if (str.toLowerCase().includes('required option \'-h, --host <link>\' not specified')) {
                console.error('Please, specify host');
            }
            else if (str.toLowerCase().includes('option \'-h, --host <link>\' argument missing')) {
                console.error('Cannot find host');
            }
            else if (str.toLowerCase().includes('required option \'-p, --port <port>\' not specified')) {
                console.error('Please, specify port');
            }
            else if (str.toLowerCase().includes('option \'-p, --input <port>\' argument missing')) {
                console.error('Cannot find port');
            }
            else if (str.toLowerCase().includes('option \'-c, --cache <path>\' argument missing')) {
                console.error('Cannot find input file');
            }
            else {
                console.error(str);
            }
            process.exit(1);
        }
    });

program.parse(process.argv);

const options = program.opts();

if (!options.cache.endsWith('/')) {
    options.cache += '/';
}

if (!fs.existsSync(options.cache)) {
    fs.mkdirSync(options.cache, { recursive: true});
}

const server = http.createServer(async (req, res) => {
    const parsedUrl = url.parse(req.url, true);
    const code = parsedUrl.pathname.slice(1);
    const filePath = path.join(options.cache, `${code}.jpg`);

    try {
        switch (req.method) {
        case 'GET':
            try {
            res.writeHead(200, { 'Content-Type': 'image/jpeg' });
            res.end(data);
            } catch {
            res.writeHead(404, { 'Content-Type': 'text/plain' });
            res.end('Not Found');
            }
            break;

        case 'PUT':
            const chunks = [];
            for await (const chunk of req) {
            chunks.push(chunk);
            }
            const buffer = Buffer.concat(chunks);
            await fs.writeFile(filePath, buffer);
            res.writeHead(201, { 'Content-Type': 'text/plain' });
            res.end('Created');
            break;

        case 'DELETE':
            try {
            await fs.unlink(filePath);
            res.writeHead(200, { 'Content-Type': 'text/plain' });
            res.end('Deleted');
            } catch {
            res.writeHead(404, { 'Content-Type': 'text/plain' });
            res.end('Not Found');
            }
            break;

        default:
            res.writeHead(405, { 'Content-Type': 'text/plain' });
            res.end('Method Not Allowed');
        }
    } catch (err) {
        res.writeHead(500, { 'Content-Type': 'text/plain' });
        res.end('Internal Server Error');
    }
});

server.listen(options.port, options.host, () => {
    console.log(`Server started http://${options.host}:${options.port}`)
})