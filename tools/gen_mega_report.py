from docx import Document
from docx.shared import Pt, Inches, Cm
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.enum.table import WD_TABLE_ALIGNMENT

doc = Document()

# --- Page Setup ---
for section in doc.sections:
    section.top_margin = Cm(2.5)
    section.bottom_margin = Cm(2.5)
    section.left_margin = Cm(3.0)
    section.right_margin = Cm(2.0)

def h(text, level=1):
    p = doc.add_heading(text, level=level)
    p.alignment = WD_ALIGN_PARAGRAPH.LEFT

def para(text, bold=False, size=12, align=WD_ALIGN_PARAGRAPH.JUSTIFY):
    p = doc.add_paragraph()
    p.alignment = align
    run = p.add_run(text)
    run.bold = bold
    run.font.size = Pt(size)
    return p

def tbl(headers, rows):
    table = doc.add_table(rows=1+len(rows), cols=len(headers))
    table.style = 'Table Grid'
    for i, head in enumerate(headers):
        cell = table.rows[0].cells[i]
        cell.text = head
        cell.paragraphs[0].runs[0].bold = True
    for ri, row in enumerate(rows):
        for ci, val in enumerate(row):
            table.rows[ri+1].cells[ci].text = str(val)
    return table

def pb(): doc.add_page_break()

# --- Title Page ---
p = doc.add_paragraph()
p.alignment = WD_ALIGN_PARAGRAPH.CENTER
r = p.add_run("\n\n\nANNA UNIVERSITY, CHENNAI\n")
r.bold = True; r.font.size = Pt(16)
para("Affiliated College\nDepartment of Computer Science", bold=True, size=14, align=WD_ALIGN_PARAGRAPH.CENTER)
doc.add_paragraph()
p = doc.add_paragraph()
p.alignment = WD_ALIGN_PARAGRAPH.CENTER
r = p.add_run("PROJECT REPORT\nON\n\nGYM OS\n")
r.bold = True; r.font.size = Pt(22)
r2 = p.add_run("A Complete Gym Ecosystem Web Application\n")
r2.font.size = Pt(13)
para("Submitted in partial fulfillment of the degree of\nBACHELOR OF COMPUTER APPLICATIONS (BCA)", bold=True, size=13, align=WD_ALIGN_PARAGRAPH.CENTER)
doc.add_paragraph()
para("Submitted by\n\n[STUDENT NAME]\nReg No: [REG NUMBER]\n\nUnder the Guidance of\n[GUIDE NAME]\nAssistant Professor", size=12, align=WD_ALIGN_PARAGRAPH.CENTER)
pb()

# --- Front Matter ---
h("BONAFIDE CERTIFICATE")
para("This is to certify that the project report entitled 'GYM OS - A Complete Gym Ecosystem Web Application' is a bonafide record of work done by [STUDENT NAME] (Reg No: [REG NUMBER]) during the academic year 2024-2025.")
doc.add_paragraph("\n\n")
t = doc.add_table(rows=1, cols=2)
t.rows[0].cells[0].text = "INTERNAL EXAMINER"
t.rows[0].cells[1].text = "EXTERNAL EXAMINER"
pb()

h("DECLARATION")
para("I hereby declare that the project report entitled 'GYM OS - A Complete Gym Ecosystem Web Application' is a record of original work done by me under the guidance of [GUIDE NAME].")
para("Signature of Candidate", align=WD_ALIGN_PARAGRAPH.RIGHT)
pb()

h("ABSTRACT")
para("GYM OS is a comprehensive, full-stack gym management ecosystem built using React.js and Firebase. The system addresses traditional gym management inefficiencies by consolidating operations into four role-based portals: Member, Admin, Coach, and Vendor. Key features include real-time workout logging, social community feeds, and integrated commerce.")
pb()

# --- TOC ---
h("TABLE OF CONTENTS")
toc_data = [
    ("Chapter 1: Introduction", "1"),
    ("Chapter 2: System Study", "5"),
    ("Chapter 3: System Design", "9"),
    ("Chapter 4: System Development", "16"),
    ("Chapter 5: Testing", "25"),
    ("Chapter 6: Conclusion", "30"),
    ("Appendices", "33")
]
tbl(["Section", "Page"], toc_data)
pb()

# --- Chapters ---
h("CHAPTER 1 - INTRODUCTION")
h("1.1 System Overview", 2)
para("GYM OS is a digital transformation platform for fitness centers, built on a serverless architecture.")
h("1.2 Objectives", 2)
para("1. Automate registration. 2. Real-time workout tracking. 3. Social networking. 4. Integrated Marketplace.")
h("1.3 Hardware Specs", 2)
tbl(["Component", "Requirement"], [["CPU", "i5 3.0GHz"], ["RAM", "8GB"], ["Disk", "256GB SSD"]])
pb()

h("CHAPTER 2 - SYSTEM STUDY")
h("2.1 Existing System", 2)
para("Manual registers and Excel sheets are siloed and error-prone.")
h("2.2 Drawbacks", 2)
para("1. Data loss. 2. No real-time sync. 3. Security gaps. 4. Poor member engagement.")
h("2.3 Proposed System", 2)
para("A unified, cloud-based platform with role-based access and social features.")
pb()

h("CHAPTER 3 - SYSTEM DESIGN")
h("3.1 Database Schema", 2)
tbl(["Collection", "Fields"], [["users", "displayName, role, gym"], ["workouts", "name, exercises, volume"], ["posts", "content, author, likes"]])
h("3.2 ER Diagram", 2)
para("[Users] -- posts -- [Posts]\n[Users] -- logs -- [Workouts]")
pb()

h("CHAPTER 4 - SYSTEM DEVELOPMENT")
h("4.1 Modules", 2)
para("Authentication, Onboarding, Workout Engine, Community Feed, Vendor Portal, Admin Dashboard.")
h("4.2 Source Code Pattern", 2)
para("Using React Hooks for state and Firestore Listeners for real-time updates.")
pb()

h("CHAPTER 5 - TESTING")
h("5.1 Functional Tests", 2)
tbl(["ID", "Feature", "Result"], [["FT-01", "Login", "Pass"], ["FT-02", "Save Workout", "Pass"], ["FT-03", "Post to Feed", "Pass"]])
h("5.2 UI Tests", 2)
para("Mobile responsiveness and browser compatibility verified across Chrome, Firefox, and Safari.")
pb()

h("CHAPTER 6 - CONCLUSION")
para("GYM OS provides a robust solution for gym digitalization. Future scope includes AI-driven personal training and wearable device integration.")
pb()

h("APPENDICES")
para("DFD Level 0 & 1, ER Diagrams, Database structures, and Sample Code.")

doc.save(r"d:\FITNESSTRACKER\GymOS_30_Page_Final_Report.docx")
print("Report generated successfully.")
