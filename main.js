const fs = require('fs');
const { program } = require('commander');

program
  .requiredOption('-i, --input <path>', 'шлях до вхідного файлу')
  .option('-o, --output <path>', 'шлях до файлу результату')
  .option('-d, --display', 'вивести результат у консоль')
  // Параметри Варіанту 7
  .option('-h, --humidity', 'відображати вологість (Humidity3pm)')
  .option('-r, --rainfall <number>', 'фільтрувати за опадами (Rainfall > значення)');

program.parseOptions(process.argv);
if (!process.argv.includes('-i') && !process.argv.includes('--input')) {
    console.error("Please, specify input file");
    process.exit(1);
}

program.parse(process.argv);
const options = program.opts();

if (!fs.existsSync(options.input)) {
    console.error("Cannot find input file");
    process.exit(1);
}

try {
    const rawData = fs.readFileSync(options.input, 'utf8');
    let data = JSON.parse(rawData);

    if (options.rainfall) {
        const minRain = parseFloat(options.rainfall);
        data = data.filter(item => item.Rainfall > minRain);
    }

    const resultLines = data.map(item => {
        let line = `${item.Rainfall} ${item.Pressure3pm}`;
        if (options.humidity) {
            line += ` ${item.Humidity3pm}`;
        }
        return line;
    });

    const outputString = resultLines.join('\n');

    if (options.display) {
        console.log(outputString);
    }

    if (options.output) {
        fs.writeFileSync(options.output, outputString, 'utf8');
    }

} catch (err) {
    process.exit(1);
}