const fs = require('fs');
const path = require('path');

const dir = 'c:\\Users\\garvi\\OneDrive\\Desktop\\exam gyan (4)\\exam gyan (2)\\exam gyan';

fs.readdirSync(dir).forEach(file => {
    if (file.endsWith('.html') && file !== 'jobs.html') {
        const filePath = path.join(dir, file);
        let content = fs.readFileSync(filePath, 'utf8');
        
        // Clean up previous additions
        content = content.replace(/\s*<a href="jobs\.html">Jobs<\/a>/g, '');
        
        // Add after Study
        const studyStr = '<a href="study.html">Study</a>';
        if (content.includes(studyStr)) {
            content = content.replace(studyStr, studyStr + '\n          <a href="jobs.html">Jobs</a>');
            fs.writeFileSync(filePath, content, 'utf8');
            console.log(`Updated ${file}`);
        } else {
            console.log(`Could not find study link in ${file}`);
        }
    }
});
