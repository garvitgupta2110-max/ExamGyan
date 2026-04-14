import os
import re
from bs4 import BeautifulSoup

target_order = [
    "Home",
    "All Exams",
    "Study",
    "Quiz",
    "Analyze",
    "Jobs",
    "Gyaani AI",
    "Login",
    "Profile",
    "Logout"
]

def get_order_index(tag):
    text = tag.get_text().strip().lower()
    href = tag.get('href', '').lower()
    id_attr = tag.get('id', '').lower()
    
    if "home" in text or "index" in href or "home" in href:
        return target_order.index("Home")
    if "all exams" in text:
        return target_order.index("All Exams")
    if "study" in text:
        return target_order.index("Study")
    if "quiz" in text:
        return target_order.index("Quiz")
    if "analyze" in text:
        return target_order.index("Analyze")
    if "job" in text:
        return target_order.index("Jobs")
    if "gyaani" in text or "chat" in href:
        return target_order.index("Gyaani AI")
    if "login" in text or "login" in href:
        return target_order.index("Login")
    if "profile" in text or "profile" in href:
        return target_order.index("Profile")
    if "logout" in text or "logout" in id_attr:
        return target_order.index("Logout")
    return 999

html_files = [f for f in os.listdir('.') if f.endswith('.html')]

for f in html_files:
    with open(f, 'r', encoding='utf-8') as file:
        content = file.read()
    
    nav_match = re.search(r'(<nav class="nav-links">)(.*?)(</nav>)', content, re.DOTALL)
    if not nav_match:
        continue
    
    nav_start = nav_match.group(1)
    nav_inner = nav_match.group(2)
    nav_end = nav_match.group(3)
    
    soup = BeautifulSoup(nav_inner, 'html.parser')
    tags = soup.find_all('a')
    
    tags.sort(key=get_order_index)
    
    new_inner = "\n"
    for tag in tags:
        tag_str = str(tag)
        lines = tag_str.strip().split('\n')
        if len(lines) == 1:
            indented = "          " + lines[0]
        else:
            indented = '\n'.join(["          " + line for line in lines])
        new_inner += indented + "\n"
        
    new_inner += "        "
    
    new_nav_block = nav_start + new_inner + nav_end
    new_content = content[:nav_match.start()] + new_nav_block + content[nav_match.end():]
    
    with open(f, 'w', encoding='utf-8') as file:
        file.write(new_content)
    
    print(f"Updated {f}")
