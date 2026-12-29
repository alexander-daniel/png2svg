'use strict';

var tape = require('tape');
var fs = require('fs');
var execFile = require('child_process').execFile;

tape.test('should create svg from png with expected contents', function (t) {

    var args = ['./cmd.js', 'test/sprite.png', 'test/out.svg'];
    execFile('node', args, function (err) {
        if (err) return console.error(err);

        var svgString = fs.readFileSync('test/out.svg', 'utf8');
        var expectedSvgString = fs.readFileSync('test/expected.svg', 'utf8');
        t.ok(svgString === expectedSvgString);
        t.end();

        fs.unlinkSync('test/out.svg');
    });

});

tape.test('should keep black and red pixels and skip transparent blue', function (t) {
    var input = 'test/colors-' + process.pid + '.png';
    var output = 'test/colors-' + process.pid + '.svg';
    // One row of three RGBA pixels.
    fs.writeFileSync(input, 'iVBORw0KGgoAAAANSUhEUgAAAAMAAAABCAYAAAAb4BS0AAAAFElEQVR4AWMAgv//GRj+MzD8ZwAAF/UD/ez67gAAAAAASUVORK5CYII=', 'base64');
    execFile(process.execPath, ['./cmd.js', input, output], function (err) {
        fs.unlinkSync(input);
        t.error(err);
        if (err) return t.end();

        var svg = fs.readFileSync(output, 'utf8');
        fs.unlinkSync(output);
        t.equal((svg.match(/<rect /g) || []).length, 2);
        t.ok(/fill="#000000"[^>]*x="0"/.test(svg));
        t.ok(/fill="#ff0000"[^>]*x="1"/.test(svg));
        t.end();
    });
});
