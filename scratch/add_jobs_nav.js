const fs = require('fs');
const path = require('path');

const dir = 'c:\\Users\\garvi\\OneDrive\\Desktop\\exam gyan (4)\\exam gyan (2)\\exam gyan';

fs.readdirSync(dir).forEach(file => {
    if (file.endsWith('.html') && file !== 'jobs.html') {
        const filePath = path.join(dir, file);
        let content = fs.readFileSync(filePath, 'utf8');
        
        // Check if Jobs is already there
        if (!content.includes('<a href="jobs.html"')) {
            const searchStr = '<a href="analyze.html">Analyze</a>';
            const replaceStr = '<a href="analyze.html">Analyze</a>\n          <a href="jobs.html">Jobs</a>';
            
            if (content.includes(searchStr)) {
                content = content.replace(searchStr, replaceStr);
                fs.writeFileSync(filePath, content, 'utf8');
                console.log(`Updated ${file}`);
            } else {
                console.log(`Could not find anchor in ${file}`);
            }
        }
    }
});
