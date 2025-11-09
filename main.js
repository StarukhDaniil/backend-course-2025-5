import { Command } from 'commander';
import { XMLBuilder } from 'fast-xml-parser';
import fs from 'fs';
import http from 'http';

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

if (!fs.existsSync(options.cache)) {
    fs.mkdirSync(options.cache, { recursive: true});
}

const server = http.createServer(async (req, res) => {

});

server.listen(options.port, options.host, () => {
    console.log(`Server started http://${options.host}:${options.port}`)
})