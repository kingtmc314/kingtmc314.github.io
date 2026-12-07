const fs = require('node:fs');
const path = require('node:path');
const math = require('mathjs');
const katex = require('katex');

const html = fs.readFileSync(path.join(__dirname, '../curve-analyzer/index.html'), 'utf8');
const start = html.indexOf('const FPExact = (() => {');
const end = html.indexOf('\nlet fpLastFx=', start);
if (start < 0 || end < 0) throw Error('Cannot locate FPExact in the production HTML.');
const FP = new Function('math', 'LANG', html.slice(start, end) + '\nreturn FPExact;')(math, 'en');

const cases = [
  ['x^2','2'], ['x^3','1'], ['x^2+3*x','2'], ['0.1*x^2','1/3'],
  ['x^4',''], ['sqrt(x)','4'], ['cbrt(x)','8'], ['x^(-2)','2'],
  ['x^(1/2)','4'], ['sin(x)','pi/6'], ['cos(x)','2'], ['sin(x^2)','2'],
  ['cos(x^2)','2'], ['exp(sin(x))','1'], ['exp(sin(x))',''],
  ['e^(sin(x))','1'], ['ln(x^2+1)','2'], ['sqrt(x^2+1)','2'],
  ['x^2*cos(x)','2'], ['x^2*exp(x)','1'], ['sin(x)/x','2'],
  ['(sin(x)+1)^3','1'], ['tan(x)','pi/4'], ['log(x)','10'],
  ['log2(x)','8'], ['2^x','3'], ['sin(x^2)','0']
];
let failures = 0;
for (const [fn, point] of cases) {
  try {
    const proof = FP.build(fn, point);
    const result = Number(math.evaluate(proof.result, {x: 1.3}));
    const a = point ? Number(FP.parse(point).evaluate()) : 1.3;
    const original = FP.parse(fn).toString();
    const h = 1e-5;
    const numericalCheck = (Number(math.evaluate(original, {x: a+h})) - Number(math.evaluate(original, {x: a-h}))) / (2*h);
    if (Math.abs(result - numericalCheck) > 1e-5 * Math.max(1, Math.abs(numericalCheck))) {
      throw Error(`Result check failed: ${result} vs ${numericalCheck}`);
    }
    for (const row of proof.rows) {
      katex.renderToString(`\\begin{aligned}${row.lhs}&=${row.rhs}\\end{aligned}`, {throwOnError: true, displayMode: true});
      if (row.formula) katex.renderToString(row.formula, {throwOnError: true});
    }
    console.log('PASS', fn, point || 'general', '=>', proof.result, proof.rows.length, 'rows');
  } catch (error) {
    failures++;
    console.error('FAIL', fn, point, error.message);
  }
}
for (const [fn, point] of [['1/x','0'], ['ln(x)','-1'], ['sqrt(x)','0'], ['sqrt(x^2)','0'], ['abs(x)','0'], ['x^2','2abc']]) {
  try {
    FP.build(fn, point);
    failures++;
    console.error('FAIL: expected rejection', fn, point);
  } catch (error) {
    console.log('PASS: rejected', fn, point, error.message);
  }
}
console.log(`Engine cases: ${cases.length + 6}; failures: ${failures}`);
process.exitCode = failures ? 1 : 0;
