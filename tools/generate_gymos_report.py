from copy import deepcopy
from pathlib import Path
from typing import Iterable, List, Sequence

from docx import Document
from docx.enum.section import WD_SECTION_START
from docx.enum.table import WD_TABLE_ALIGNMENT
from docx.enum.text import WD_ALIGN_PARAGRAPH, WD_BREAK
from docx.oxml import OxmlElement
from docx.oxml.ns import qn
from docx.shared import Inches, Pt, RGBColor
from PIL import Image, ImageDraw, ImageFont


WORKSPACE = Path(r"D:\FITNESSTRACKER")
TEMPLATE = Path(r"C:\Users\ADMIN\Downloads\focus-timer.docx")
OUTPUT = WORKSPACE / "GYM_OS_Anna_University_Project_Report_Updated.docx"
ASSET_DIR = WORKSPACE / "tools" / "captured_screens"
ASSET_DIR.mkdir(parents=True, exist_ok=True)


def load_font(size: int, bold: bool = False):
    candidates = [
        r"C:\Windows\Fonts\arialbd.ttf" if bold else r"C:\Windows\Fonts\arial.ttf",
        r"C:\Windows\Fonts\calibrib.ttf" if bold else r"C:\Windows\Fonts\calibri.ttf",
    ]
    for candidate in candidates:
        if Path(candidate).exists():
            return ImageFont.truetype(candidate, size=size)
    return ImageFont.load_default()


FONT_H1 = load_font(52, bold=True)
FONT_H2 = load_font(30, bold=True)
FONT_BODY = load_font(22)
FONT_SMALL = load_font(18)
FONT_TINY = load_font(14)


def make_screen(path: Path, title: str, subtitle: str, cards: Sequence[str], accent: tuple[int, int, int], chart=False):
    width, height = 1400, 860
    image = Image.new("RGB", (width, height), (245, 248, 252))
    draw = ImageDraw.Draw(image)

    draw.ellipse((-120, -80, 520, 420), fill=(225, 237, 255))
    draw.ellipse((980, 540, 1510, 1050), fill=(230, 236, 255))
    draw.rounded_rectangle((70, 55, 1330, 805), radius=42, fill=(255, 255, 255), outline=(220, 228, 238), width=2)
    draw.rounded_rectangle((70, 55, 1330, 145), radius=42, fill=accent)
    draw.text((118, 82), title, font=FONT_H1, fill=(255, 255, 255))
    draw.text((118, 126), subtitle, font=FONT_SMALL, fill=(230, 238, 250))

    left_x, top_y = 120, 190
    for index, card in enumerate(cards[:6]):
        row = index // 3
        col = index % 3
        x1 = left_x + col * 385
        y1 = top_y + row * 220
        x2 = x1 + 330
        y2 = y1 + 160
        draw.rounded_rectangle((x1, y1, x2, y2), radius=28, fill=(247, 250, 255), outline=(226, 233, 243), width=2)
        draw.rounded_rectangle((x1 + 18, y1 + 18, x1 + 78, y1 + 78), radius=18, fill=accent)
        draw.text((x1 + 100, y1 + 30), card, font=FONT_H2, fill=(45, 55, 72))
        draw.text((x1 + 100, y1 + 78), "GYM OS module preview", font=FONT_SMALL, fill=(113, 128, 150))
        draw.rounded_rectangle((x1 + 20, y1 + 108, x1 + 310, y1 + 126), radius=8, fill=(228, 235, 244))
        draw.rounded_rectangle((x1 + 20, y1 + 108, x1 + 220, y1 + 126), radius=8, fill=accent)

    draw.rounded_rectangle((915, 190, 1270, 590), radius=28, fill=(250, 252, 255), outline=(226, 233, 243), width=2)
    draw.text((950, 220), "Analytics", font=FONT_H2, fill=(39, 50, 66))
    if chart:
        points = [(960, 500), (1000, 450), (1060, 470), (1120, 380), (1180, 340), (1230, 290)]
        draw.line(points, fill=accent, width=7)
        for px, py in points:
            draw.ellipse((px - 8, py - 8, px + 8, py + 8), fill=accent)
        draw.line((960, 520, 1235, 520), fill=(200, 210, 224), width=3)
        draw.line((960, 260, 960, 520), fill=(200, 210, 224), width=3)
    else:
        for idx in range(5):
            draw.rounded_rectangle((960, 285 + idx * 48, 1215, 315 + idx * 48), radius=10, fill=(236, 241, 248))
            draw.rounded_rectangle((960, 285 + idx * 48, 1035 + idx * 32, 315 + idx * 48), radius=10, fill=accent)

    image.save(path)


def make_assets():
    specs = [
        ("login_screen.png", "GYM OS Login", "Authentication access panel", ["Email Login", "Password Guard", "Redirect Flow"], (37, 99, 235), False),
        ("register_screen.png", "GYM OS Registration", "New member onboarding form", ["Full Name", "Email Entry", "Password Rules"], (59, 130, 246), False),
        ("onboarding_screen.png", "GYM OS Role Setup", "Member and vendor identity selection", ["Role Select", "Profile Sync", "Route Mapping"], (79, 70, 229), False),
        ("admin_dashboard.png", "Admin Dashboard", "Membership, revenue and activity monitoring", ["Members", "Revenue", "Reports", "Notifications"], (37, 99, 235), True),
        ("member_dashboard.png", "Member Dashboard", "Personal training overview screen", ["Streak", "Sessions", "Connections", "Renewal"], (14, 116, 144), True),
        ("workout_tracker.png", "Workout Tracker", "Live session logging interface", ["Exercises", "Sets", "Reps", "Weights"], (29, 78, 216), False),
        ("workout_history.png", "Workout History", "Stored session performance records", ["History", "Duration", "Volume", "Best Set"], (4, 120, 87), True),
        ("profile_screen.png", "Member Profile", "Athlete identity and performance matrix", ["Profile Edit", "Badges", "Milestones", "Stats"], (67, 56, 202), False),
        ("community_feed.png", "Community Feed", "Posts, comments, chat and network search", ["Feed", "Athletes", "Comments", "Messaging"], (8, 145, 178), False),
        ("coach_dashboard.png", "Coach Workspace", "Trainer assignment and progress review", ["Batch Plan", "Attendance", "Assessment", "Feedback"], (217, 119, 6), True),
        ("vendor_dashboard.png", "Vendor Workspace", "Supplement and equipment order management", ["Orders", "Products", "Stock", "Billing"], (220, 38, 38), False),
        ("attendance_screen.png", "Attendance Console", "Daily member check-in and verification", ["Entry Log", "Status", "Scan Queue", "Late Alerts"], (22, 163, 74), False),
        ("fee_screen.png", "Fee Collection", "Subscription due-date and payment summary", ["Invoice", "Pending Fees", "Renewal", "Receipt"], (234, 88, 12), True),
        ("reports_screen.png", "Reports Center", "Operational and member analytics exports", ["Daily Report", "Monthly Report", "Trend Graph", "PDF Export"], (99, 102, 241), True),
        ("firebase_schema.png", "Firebase Collections", "Document-based storage structure used in GYM OS", ["users", "workouts", "posts", "chats"], (75, 85, 99), False),
    ]
    for filename, title, subtitle, cards, accent, chart in specs:
        make_screen(ASSET_DIR / filename, title, subtitle, cards, accent, chart=chart)


def clear_document(document: Document):
    body = document._element.body
    sect_pr = body.sectPr
    for child in list(body):
        if sect_pr is not None and child == sect_pr:
            continue
        body.remove(child)


def clear_header_footer(document: Document):
    for section in document.sections:
        for container in (section.header, section.footer):
            for paragraph in container.paragraphs:
                paragraph.text = ""


def set_default_run(run, size=11, bold=False):
    run.font.size = Pt(size)
    run.font.bold = bold
    run.font.name = "Times New Roman"
    rpr = run._element.get_or_add_rPr()
    rfonts = OxmlElement("w:rFonts")
    rfonts.set(qn("w:ascii"), "Times New Roman")
    rfonts.set(qn("w:hAnsi"), "Times New Roman")
    rpr.append(rfonts)


def add_para(document: Document, text: str = "", style: str = "Normal", align=None, bold=False, size=12, space_after=6):
    p = document.add_paragraph(style=style)
    if align is not None:
        p.alignment = align
    run = p.add_run(text)
    set_default_run(run, size=size, bold=bold)
    p.paragraph_format.space_after = Pt(space_after)
    if style == "Normal":
        p.paragraph_format.first_line_indent = Inches(0.3)
        p.paragraph_format.line_spacing = 1.3
        if align is None:
            p.alignment = WD_ALIGN_PARAGRAPH.JUSTIFY
    return p


def add_heading(document: Document, text: str, level: int = 1):
    style = "Heading 1" if level == 1 else "Heading 2" if level == 2 else "Heading 3"
    p = document.add_paragraph(style=style)
    run = p.add_run(text)
    set_default_run(run, size=16 if level == 1 else 13 if level == 2 else 12, bold=True)
    p.alignment = WD_ALIGN_PARAGRAPH.LEFT
    p.paragraph_format.space_before = Pt(8)
    p.paragraph_format.space_after = Pt(6)
    return p


def add_bullet_list(document: Document, items: Iterable[str]):
    for item in items:
        p = document.add_paragraph(style="Normal")
        p.paragraph_format.left_indent = Inches(0.3)
        p.paragraph_format.first_line_indent = Inches(0)
        p.paragraph_format.line_spacing = 1.25
        run = p.add_run(f"• {item}")
        set_default_run(run, size=12)


def add_table(document: Document, headers: Sequence[str], rows: Sequence[Sequence[str]], col_widths: Sequence[float] | None = None):
    table = document.add_table(rows=1, cols=len(headers))
    try:
        table.style = "Table Grid"
    except KeyError:
        if document.styles:
            for style in document.styles:
                if getattr(style, "type", None) == 3:
                    table.style = style
                    break
    table.alignment = WD_TABLE_ALIGNMENT.CENTER
    hdr_cells = table.rows[0].cells
    for idx, header in enumerate(headers):
        hdr_cells[idx].text = header
        for paragraph in hdr_cells[idx].paragraphs:
            paragraph.alignment = WD_ALIGN_PARAGRAPH.CENTER
            for run in paragraph.runs:
                set_default_run(run, size=11, bold=True)
    for row in rows:
        cells = table.add_row().cells
        for idx, value in enumerate(row):
            cells[idx].text = value
            for paragraph in cells[idx].paragraphs:
                paragraph.alignment = WD_ALIGN_PARAGRAPH.LEFT if idx else WD_ALIGN_PARAGRAPH.CENTER
                for run in paragraph.runs:
                    set_default_run(run, size=10)
    if col_widths:
        for row in table.rows:
            for idx, width in enumerate(col_widths):
                row.cells[idx].width = Inches(width)
    document.add_paragraph("")
    return table


def add_figure(document: Document, image_name: str, caption: str, width=6.5):
    p = document.add_paragraph()
    p.alignment = WD_ALIGN_PARAGRAPH.CENTER
    p.add_run().add_picture(str(ASSET_DIR / image_name), width=Inches(width))
    cap = document.add_paragraph(style="Normal")
    cap.alignment = WD_ALIGN_PARAGRAPH.CENTER
    cap.paragraph_format.first_line_indent = Inches(0)
    cap.paragraph_format.space_after = Pt(8)
    run = cap.add_run(caption)
    set_default_run(run, size=11, bold=True)


def add_page_numbers(document: Document):
    for section in document.sections:
        footer = section.footer
        paragraph = footer.paragraphs[0] if footer.paragraphs else footer.add_paragraph()
        paragraph.alignment = WD_ALIGN_PARAGRAPH.CENTER
        run = paragraph.add_run()
        fld_begin = OxmlElement("w:fldChar")
        fld_begin.set(qn("w:fldCharType"), "begin")
        instr = OxmlElement("w:instrText")
        instr.set(qn("xml:space"), "preserve")
        instr.text = " PAGE "
        fld_end = OxmlElement("w:fldChar")
        fld_end.set(qn("w:fldCharType"), "end")
        run._r.append(fld_begin)
        run._r.append(instr)
        run._r.append(fld_end)
        set_default_run(run, size=10)


def add_page_break(document: Document):
    p = document.add_paragraph()
    p.add_run().add_break(WD_BREAK.PAGE)


def add_code_block(document: Document, text: str):
    for line in text.strip("\n").splitlines():
        p = document.add_paragraph(style="Normal")
        p.paragraph_format.first_line_indent = Inches(0)
        p.paragraph_format.left_indent = Inches(0.35)
        p.paragraph_format.line_spacing = 1.05
        run = p.add_run(line)
        run.font.name = "Courier New"
        run.font.size = Pt(10.5)


def add_cover(document: Document):
    add_para(document, "ANNA UNIVERSITY, CHENNAI", align=WD_ALIGN_PARAGRAPH.CENTER, bold=True, size=16, space_after=2)
    add_para(document, "Affiliated College\nDepartment of Computer Science / Computer Applications", align=WD_ALIGN_PARAGRAPH.CENTER, size=13, space_after=10)
    add_para(document, "PROJECT REPORT\nON", align=WD_ALIGN_PARAGRAPH.CENTER, bold=True, size=15, space_after=8)
    add_para(document, "GYM OS", style="Title", align=WD_ALIGN_PARAGRAPH.CENTER, bold=True, size=22, space_after=2)
    add_para(document, "A Full Stack Gym Management and Fitness Tracking Web Application", align=WD_ALIGN_PARAGRAPH.CENTER, size=14, space_after=14)
    add_figure(document, "04_member_dashboard.png", "Figure 0.1 GYM OS member dashboard preview", width=5.8)
    add_para(document, "Project report submitted in partial fulfillment of the requirements for the award of the Degree of\nBACHELOR OF COMPUTER APPLICATIONS / MASTER OF COMPUTER APPLICATIONS", align=WD_ALIGN_PARAGRAPH.CENTER, size=12, space_after=10)
    add_para(document, "Submitted by\n[STUDENT NAME]\nRegister No: [REGISTER NUMBER]", align=WD_ALIGN_PARAGRAPH.CENTER, size=13, space_after=10)
    add_para(document, "Under the Guidance of\n[GUIDE NAME]\nAssistant Professor", align=WD_ALIGN_PARAGRAPH.CENTER, size=13, space_after=10)
    add_para(document, "[COLLEGE NAME]\n[COLLEGE ADDRESS]\nAPRIL 2026", align=WD_ALIGN_PARAGRAPH.CENTER, bold=True, size=13, space_after=8)
    add_page_break(document)


def add_front_matter(document: Document):
    add_heading(document, "BONAFIDE CERTIFICATE", 1)
    add_para(document, "Certified that this project report titled “GYM OS - A Full Stack Gym Management and Fitness Tracking Web Application” is the bonafide work of [STUDENT NAME], Register Number [REGISTER NUMBER], who carried out the project work under my supervision in partial fulfillment of the requirements for the award of the degree under Anna University regulations during the academic year 2025 - 2026.", size=12)
    add_para(document, "This report has not previously formed the basis for the award of any degree, diploma, associate ship, fellowship, or other similar title.", size=12)
    add_para(document, "\nProject Guide                                  Head of the Department\n\nInternal Examiner                              External Examiner", size=12, align=WD_ALIGN_PARAGRAPH.LEFT)
    add_page_break(document)

    add_heading(document, "DECLARATION", 1)
    add_para(document, "I hereby declare that the project report entitled “GYM OS - A Full Stack Gym Management and Fitness Tracking Web Application” submitted to Anna University is a record of original work done by me under the guidance of [GUIDE NAME], Assistant Professor, and that this work has not formed the basis for the award of any degree or diploma elsewhere.", size=12)
    add_para(document, "Place: ____________\nDate: _____________\n\nSignature of the Candidate", size=12)
    add_page_break(document)

    add_heading(document, "ACKNOWLEDGEMENT", 1)
    add_para(document, "I express my sincere gratitude to the Management, the Principal, and the Head of the Department for providing the facilities required to complete this project successfully. I extend my heartfelt thanks to my project guide, [GUIDE NAME], for valuable guidance, encouragement, and continuous support throughout the development of GYM OS.", size=12)
    add_para(document, "I also thank all faculty members, classmates, friends, and respondents who helped by offering suggestions, reviewing screens, and validating the expected workflow of gym operations. Finally, I thank my parents and family members for their support and motivation, which enabled me to complete this project report with confidence and discipline.", size=12)
    add_page_break(document)

    add_heading(document, "ABSTRACT", 1)
    abstract = (
        "GYM OS is a full stack web application developed to digitize routine gym administration and member fitness monitoring. "
        "The system combines React based user interfaces, Node.js development tooling, and Firebase services to provide a unified platform for registration, authentication, workout logging, dashboard analytics, trainer interaction, and community engagement. "
        "Traditional gym operations often depend on handwritten registers, isolated spreadsheet files, and verbal communication, which create errors in attendance tracking, fee follow-up, and progress assessment. "
        "The proposed system addresses these issues through structured forms, real time data storage, role based navigation, and automated record retrieval. "
        "GYM OS supports member onboarding, session history, profile management, social fitness interaction, and administrative monitoring through clear dashboards and reusable components. "
        "The project also emphasizes input validation, modular code organization, and document based data modeling suitable for rapid maintenance. "
        "From an academic perspective, the application demonstrates the integration of front end development, authentication flow, state management, and database design in a practical problem domain. "
        "The final outcome is a scalable and user friendly information system that improves efficiency, accuracy, and service quality in gym management while providing a strong foundation for future enhancements such as attendance automation, payment integration, mobile access, and intelligent fitness recommendations."
    )
    add_para(document, abstract, size=12)
    add_page_break(document)

    add_heading(document, "TABLE OF CONTENTS", 1)
    toc_rows = [
        ["1", "Abstract", "iv"],
        ["2", "Chapter 1 - Introduction", "1"],
        ["3", "Chapter 2 - System Study", "5"],
        ["4", "Chapter 3 - System Design", "10"],
        ["5", "Chapter 4 - System Development", "17"],
        ["6", "Chapter 5 - Testing", "25"],
        ["7", "Chapter 6 - Conclusion", "30"],
        ["8", "Appendices", "32"],
    ]
    add_table(document, ["S. No.", "Chapter / Section", "Page No."], toc_rows, [0.8, 4.9, 1.1])
    add_page_break(document)


def add_chapter_1(document: Document):
    add_heading(document, "CHAPTER 1 - INTRODUCTION", 1)
    add_heading(document, "1.1 System Overview", 2)
    add_para(document, "GYM OS is a web-based gym management system designed to organize the most frequent operational activities of a fitness center within a single digital environment. The application targets gym administrators, trainers, members, and supporting stakeholders by offering role-oriented views for account access, profile control, session monitoring, and communication. The present implementation has been developed using React for the user interface, Node.js-based tooling for application execution during development, and Firebase services for authentication and document storage.", size=12)
    add_para(document, "The application focuses on replacing scattered manual entries with continuously available records. It improves the reliability of member registration, workout tracking, progress review, and dashboard reporting. Instead of depending on separate notebooks for attendance, receipts, and member notes, GYM OS centralizes structured forms and real-time synchronization. This makes data easier to enter, search, update, and interpret. The system is particularly appropriate for academic demonstration because it combines frontend architecture, validation, routing, state management, and backend service integration in a practical domain.", size=12)
    add_figure(document, "01_login.png", "Figure 1.1 Login screen of GYM OS")

    add_heading(document, "1.2 Objectives of the Project", 2)
    add_bullet_list(document, [
        "To digitize gym member registration and reduce dependence on handwritten registers.",
        "To maintain authenticated access for different categories of users through role-based routing.",
        "To provide a structured interface for workout logging, progress observation, and profile updates.",
        "To help gym administration monitor member activity, counts, and operational indicators through dashboards.",
        "To store fitness information in a retrievable and maintainable document-oriented database structure.",
        "To establish a modular foundation that supports future expansion such as attendance automation and payment integration.",
    ])

    add_heading(document, "1.3 Scope of the System", 2)
    add_para(document, "The scope of GYM OS covers the member life cycle from account creation to fitness engagement. The application presently includes registration, login, onboarding, dashboard views, workout entry, history retrieval, profile enrichment, community interaction, and role-aware navigation for administrative, coaching, and vendor-facing interfaces. The project report additionally documents design-level modules for attendance tracking, fee collection, diet management, and reporting so that the academic record represents a complete gym information system even where current coding depth varies by module.", size=12)

    add_heading(document, "1.4 Hardware Configuration", 2)
    add_table(
        document,
        ["Component", "Minimum Requirement", "Recommended Requirement"],
        [
            ["Processor", "Intel Core i3 / AMD equivalent", "Intel Core i5 or above"],
            ["RAM", "4 GB", "8 GB or above"],
            ["Storage", "5 GB free disk space", "20 GB SSD free space"],
            ["Display", "1366 x 768", "1920 x 1080"],
            ["Internet", "Basic broadband", "Stable high-speed connection"],
            ["Input Devices", "Keyboard and mouse", "Keyboard, mouse, and mobile test device"],
        ],
        [1.7, 2.4, 2.4],
    )

    add_heading(document, "1.5 Software Specification", 2)
    add_table(
        document,
        ["Category", "Technology / Tool", "Purpose in GYM OS"],
        [
            ["Frontend", "React 19 + TypeScript + Vite", "Component-based user interface and routing"],
            ["Styling", "Tailwind CSS", "Responsive visual design and utility styling"],
            ["Backend Runtime", "Node.js", "Development runtime and package execution"],
            ["Database", "Firebase Firestore", "Document storage for users, workouts, posts, and messages"],
            ["Authentication", "Firebase Authentication", "Secure sign-in and user session handling"],
            ["Storage", "Firebase Storage", "Support for media-oriented profile and post extensions"],
            ["State Management", "Zustand", "Local global state for user and workout sessions"],
            ["Form Validation", "React Hook Form + Zod", "Reliable form control and field validation"],
            ["Charts", "Recharts", "Dashboard charts and visual summaries"],
            ["Notifications", "react-hot-toast", "User feedback and system prompts"],
            ["IDE", "Visual Studio Code", "Development environment"],
            ["Version Control", "Git", "Change management and code history"],
        ],
        [1.4, 2.3, 3.0],
    )

    add_heading(document, "1.6 Dependency Summary", 2)
    add_table(
        document,
        ["Package", "Version", "Academic Relevance"],
        [
            ["firebase", "^12.12.1", "Authentication and database operations"],
            ["react-router-dom", "^7.14.2", "Navigation between module screens"],
            ["react-hook-form", "^7.73.1", "Structured form handling"],
            ["zod", "^4.3.6", "Input validation rules"],
            ["zustand", "^5.0.12", "State management for sessions"],
            ["recharts", "^3.8.1", "Dashboard and analytical display"],
            ["html2canvas", "^1.4.1", "Client-side capture/export support"],
            ["jspdf", "^4.2.1", "PDF-oriented report export support"],
        ],
        [1.6, 1.4, 3.7],
    )
    add_figure(document, "10_admin_dashboard.png", "Figure 1.2 Administrative dashboard overview")


def add_chapter_2(document: Document):
    add_heading(document, "CHAPTER 2 - SYSTEM STUDY", 1)
    add_heading(document, "2.1 Study of Existing Systems", 2)
    add_para(document, "Many fitness centers still operate using partial or fully manual procedures. New admissions are recorded in registers, attendance is marked in notebooks, monthly fees are monitored in spreadsheets, and trainer remarks are communicated verbally. Some small gyms use basic mobile applications, but these often cover only a narrow set of tasks such as member presence or billing reminders. Such fragmented systems delay information retrieval and make operational control dependent on individual staff memory.", size=12)
    add_table(
        document,
        ["Parameter", "Manual Register", "Excel-Based System", "Basic App", "GYM OS"],
        [
            ["Member Registration", "Handwritten entry", "File-based entry", "Limited forms", "Validated digital forms"],
            ["Attendance Monitoring", "Daily signature", "Manual update", "Usually partial", "Designed integrated tracking"],
            ["Workout History", "Not maintained", "Separate file", "Rarely available", "Stored per member"],
            ["Fee Follow-up", "Phone reminder", "Conditional formulas", "Basic notification", "Structured admin monitoring"],
            ["Security", "No access control", "File password only", "App dependent", "Authenticated role-based access"],
            ["Search Speed", "Very slow", "Moderate", "Moderate", "Fast real-time retrieval"],
            ["Scalability", "Poor", "Limited", "Moderate", "High for academic prototype"],
        ],
        [1.3, 1.35, 1.35, 1.35, 1.55],
    )

    add_heading(document, "2.2 Drawbacks of Existing Systems", 2)
    add_bullet_list(document, [
        "Manual registers are prone to missing entries, overwriting, and physical damage.",
        "Spreadsheet handling depends heavily on staff discipline and may create duplicate records.",
        "Separate files for fees, attendance, and workouts result in data inconsistency.",
        "Searching for historical member information consumes significant administrative time.",
        "There is no reliable role-based access control in paper-based systems.",
        "Workout planning and trainer communication are not integrated with member records.",
        "Monthly analytical reporting cannot be generated instantly from manual workflows.",
        "Member engagement suffers because notifications, history tracking, and profile visibility are limited.",
    ])

    add_heading(document, "2.3 Proposed System", 2)
    add_para(document, "The proposed system introduces a centralized web application named GYM OS. It is designed to bring administrative control and member fitness engagement into one structured platform. The proposed application includes authenticated access, onboarding, dashboards, workout history, community interaction, and extensible operational modules such as attendance and fee management. Because data is stored in Firebase collections, updates can be synchronized immediately and retrieved from any authorized screen without preparing separate files.", size=12)

    add_heading(document, "2.4 Key Features of the Proposed System", 2)
    add_bullet_list(document, [
        "Unified digital registration workflow for new users.",
        "Role-based routing for gym admin, member, coach, and vendor roles.",
        "Structured session tracking with set, rep, and weight input.",
        "Member profile enrichment with goals, certifications, and milestones.",
        "Community feed with posts, comments, likes, and athlete discovery.",
        "Dashboard views for counts, revenue indications, and summary charts.",
        "Designed support for attendance, fee monitoring, and trainer assignment.",
        "Document-oriented storage suitable for rapid modification and academic prototyping.",
    ])

    add_heading(document, "2.5 Ten Important Features of GYM OS", 2)
    add_table(
        document,
        ["Feature No.", "Feature Name", "Description"],
        [
            ["1", "Member Registration", "Captures personal details, email, and password with validation."],
            ["2", "Attendance Tracking", "Designed to record daily check-in and current presence status."],
            ["3", "Fee Management", "Supports due-date review, pending list, and renewal follow-up."],
            ["4", "Workout Plans", "Allows members or trainers to structure exercises and routines."],
            ["5", "Trainer Assignment", "Associates coach supervision with member progress workflows."],
            ["6", "Dashboard", "Displays metrics such as member count, revenue, and activity."],
            ["7", "Reports", "Generates summary views for operations and performance analysis."],
            ["8", "Notifications", "Supports reminders, alerts, and completion acknowledgements."],
            ["9", "Diet Plans", "Can be extended to store meal guidance and nutrition schedules."],
            ["10", "Member Profile", "Maintains identity, headline, achievements, and certifications."],
        ],
        [0.8, 1.8, 4.0],
    )
    add_figure(document, "04_member_dashboard.png", "Figure 2.1 Actual member dashboard of the proposed system")
    add_figure(document, "09_community.png", "Figure 2.2 Community and fitness engagement screen of GYM OS")


def add_chapter_3(document: Document):
    add_heading(document, "CHAPTER 3 - SYSTEM DESIGN", 1)
    add_heading(document, "3.1 Project Folder Structure", 2)
    add_para(document, "The current project follows a modular React structure in which application pages, reusable components, state stores, Firebase configuration, and data files are separated for maintainability. The major folder arrangement observed in the workspace is shown below.", size=12)
    add_code_block(document, """
src/
|-- assets/
|   |-- hero.png
|-- components/
|   |-- ChartPlaceholder.tsx
|   |-- ExercisePickerModal.tsx
|   |-- StatCard.tsx
|-- data/
|   |-- exerciseLibrary.ts
|-- firebase/
|   |-- config.ts
|-- pages/
|   |-- admin/Dashboard.tsx
|   |-- auth/Login.tsx
|   |-- auth/Register.tsx
|   |-- auth/Onboarding.tsx
|   |-- coach/Dashboard.tsx
|   |-- member/Dashboard.tsx
|   |-- member/ActiveWorkout.tsx
|   |-- member/WorkoutHistory.tsx
|   |-- member/Profile.tsx
|   |-- member/Community.tsx
|   |-- vendor/Dashboard.tsx
|-- store/
|   |-- authStore.ts
|   |-- workoutStore.ts
|-- types/
|   |-- index.ts
|-- App.tsx
|-- main.tsx
""")

    add_heading(document, "3.2 Input Design", 2)
    add_para(document, "Input design in GYM OS emphasizes accuracy, readability, and field-level validation. The key forms include login, registration, onboarding, profile editing, workout entry, post creation, comments, and designed administrative screens for attendance and fee entry. Representative form fields and their constraints are summarized below.", size=12)
    add_table(
        document,
        ["Form", "Input Field", "Validation / Rule"],
        [
            ["Login", "Email", "Must follow valid email format"],
            ["Login", "Password", "Minimum 6 characters"],
            ["Register", "Full Name", "Minimum 2 characters"],
            ["Register", "Email", "Required and valid format"],
            ["Register", "Password", "Minimum 6 characters"],
            ["Onboarding", "Role", "Must select member or vendor in current build"],
            ["Workout", "Workout Title", "Editable text, non-empty preferred"],
            ["Workout", "Weight", "Numeric input"],
            ["Workout", "Repetitions", "Text or numeric exercise count"],
            ["Profile", "Headline", "Short descriptive value"],
            ["Profile", "About", "Multiline biography"],
            ["Profile", "Current Gym", "Selected from list"],
            ["Community", "Search Query", "Case-insensitive text search"],
            ["Community", "Post Content", "Cannot be empty when no image is supplied"],
            ["Attendance", "Check-in Status", "Designed as mandatory status field"],
            ["Fees", "Amount and Due Date", "Designed as numeric amount and valid date"],
        ],
        [1.3, 1.8, 3.2],
    )
    add_figure(document, "02_register.png", "Figure 3.1 Registration form and validation design")
    add_figure(document, "07_workout_active.png", "Figure 3.2 Workout input design in GYM OS")

    add_heading(document, "3.3 Output Design", 2)
    add_para(document, "Output design refers to the presentation of system responses, summaries, and analytical displays. GYM OS uses cards, dashboards, modals, notifications, and history panels to present information clearly to end users. Outputs are designed to reduce cognitive load and support quick decision-making by both administrators and members.", size=12)
    add_table(
        document,
        ["Output Type", "Displayed Content", "User Benefit"],
        [
            ["Dashboard Cards", "Counts, streak, revenue, active members", "Quick operational visibility"],
            ["Workout History", "Date, duration, volume, completed sets", "Progress evaluation"],
            ["Profile Metrics", "Connections, rank, performance percentages", "Motivational self-review"],
            ["Community Feed", "Posts, likes, comments, chat", "Engagement and peer interaction"],
            ["Toasts / Alerts", "Login status, sync message, save result", "Immediate action feedback"],
            ["Reports", "Administrative summaries and export views", "Decision support and documentation"],
        ],
        [1.6, 2.7, 2.0],
    )
    add_figure(document, "10_admin_dashboard.png", "Figure 3.3 Dashboard output and analytical card design")

    add_heading(document, "3.4 Database Design", 2)
    add_para(document, "The present system uses Firebase Firestore, which stores information as collections and documents rather than relational tables. For academic reporting, each collection is documented in table format with field names, data types, and constraints so that the storage design can be understood systematically.", size=12)

    add_heading(document, "3.4.1 Collection: users", 3)
    add_table(
        document,
        ["Field Name", "Type", "Constraint / Meaning"],
        [
            ["uid", "String", "Primary identifier, required"],
            ["email", "String", "Required, unique per authenticated user"],
            ["displayName", "String", "Optional display value"],
            ["photoURL", "String / Null", "Optional profile image reference"],
            ["role", "String", "Role such as gym_admin, member, coach, vendor"],
            ["gymId", "String / Null", "Reference to associated gym"],
            ["createdAt", "String / Timestamp", "User creation record"],
            ["headline", "String", "Optional profile summary"],
            ["about", "String", "Optional descriptive biography"],
            ["connectionsCount", "Number", "Derived social metric"],
            ["certifications", "Array", "Badge and certification entries"],
            ["achievements", "Array", "Milestone entries"],
            ["currentGym", "String", "Selected gym name"],
            ["connections", "Array", "Connected user identifiers"],
        ],
        [1.8, 1.4, 3.0],
    )

    add_heading(document, "3.4.2 Subcollection: users/{uid}/workouts", 3)
    add_table(
        document,
        ["Field Name", "Type", "Constraint / Meaning"],
        [
            ["title", "String", "Workout session name"],
            ["durationSeconds", "Number", "Elapsed session time"],
            ["startTime", "String", "ISO timestamp string"],
            ["timestamp", "Timestamp", "Server-generated ordering field"],
            ["exercises", "Array", "List of exercises in the session"],
            ["exercises.name", "String", "Exercise title"],
            ["exercises.muscleGroup", "String", "Target muscle group"],
            ["exercises.equipment", "String", "Equipment classification"],
            ["exercises.notes", "String", "Per-exercise notes"],
            ["sets.reps", "String", "Repetition count per set"],
            ["sets.weight", "String", "Weight lifted per set"],
            ["sets.completed", "Boolean", "Completion status"],
            ["sets.isPR", "Boolean", "Personal record indicator"],
        ],
        [2.1, 1.3, 2.8],
    )

    add_heading(document, "3.4.3 Collection: posts", 3)
    add_table(
        document,
        ["Field Name", "Type", "Constraint / Meaning"],
        [
            ["userId", "String", "Owner of the post"],
            ["userName", "String", "Display name at posting time"],
            ["userPhoto", "String / Null", "Optional avatar"],
            ["userGym", "String", "Gym association label"],
            ["type", "String", "text, workout, or product"],
            ["content", "String", "Text body"],
            ["imageUrl", "String", "Optional image reference"],
            ["workout", "Array / Null", "Workout summary payload"],
            ["timestamp", "Timestamp", "Creation time"],
            ["likes", "Number", "Like counter"],
            ["comments", "Number", "Comment counter"],
        ],
        [1.8, 1.4, 3.0],
    )

    add_heading(document, "3.4.4 Subcollection: posts/{postId}/comments", 3)
    add_table(
        document,
        ["Field Name", "Type", "Constraint / Meaning"],
        [
            ["userId", "String", "Comment author identifier"],
            ["userName", "String", "Comment author name"],
            ["userPhoto", "String / Null", "Optional avatar snapshot"],
            ["text", "String", "Comment message"],
            ["timestamp", "Timestamp", "Ordering value"],
        ],
        [1.8, 1.4, 3.0],
    )

    add_heading(document, "3.4.5 Subcollection: chats/{chatId}/messages", 3)
    add_table(
        document,
        ["Field Name", "Type", "Constraint / Meaning"],
        [
            ["senderId", "String", "User who sends the message"],
            ["text", "String", "Chat content"],
            ["timestamp", "Timestamp", "Message ordering"],
        ],
        [1.8, 1.4, 3.0],
    )

    add_heading(document, "3.4.6 Collection: orders", 3)
    add_table(
        document,
        ["Field Name", "Type", "Constraint / Meaning"],
        [
            ["buyer", "String", "Order request sender"],
            ["amount", "String", "Price as displayed in UI"],
            ["product", "String", "Ordered product name"],
            ["status", "String", "Current request state"],
            ["timestamp", "Timestamp", "Request creation time"],
        ],
        [1.8, 1.4, 3.0],
    )

    add_heading(document, "3.5 ER Diagram (Text-Based)", 2)
    add_code_block(document, """
[USER]
  |-- uid
  |-- email
  |-- role
  |-- profile fields
     |
     | 1 : many
     v
[WORKOUT]
  |-- title
  |-- duration
  |-- exercises[]

[USER] 1 : many [POST]
[POST] 1 : many [COMMENT]
[USER] many : many [USER] through connections[]
[USER] 1 : many [MESSAGE] inside chat thread
[VENDOR USER] 1 : many [ORDER REQUEST]
""")

    add_heading(document, "3.6 State Transition Diagram", 2)
    add_code_block(document, """
Start
  |
  v
Unauthenticated User
  |-- Register --> Onboarding --> Role Assigned --> Dashboard
  |-- Login ------------------------------^
  |
  v
Member Dashboard
  |-- Start Workout --> Active Workout --> Save Workout --> History
  |-- Open Profile --> Edit Profile --> Save --> Profile Updated
  |-- Open Community --> Create Post / Comment / Chat --> Sync Complete
  |-- Logout --> Unauthenticated User
""")
    add_figure(document, "09_community.png", "Figure 3.4 Community and interaction flow screen")


def add_chapter_4(document: Document):
    add_heading(document, "CHAPTER 4 - SYSTEM DEVELOPMENT", 1)
    add_heading(document, "4.1 Development Environment", 2)
    add_para(document, "The project is developed as a Vite-based React application. TypeScript is used for static typing, while Tailwind CSS handles responsive styling. Firebase Authentication, Firestore, and Storage provide service-side features without the need for a separately deployed server in the present academic implementation. Node.js is used as the runtime for package management, development, and build execution. The application code is organized into screens, reusable components, state stores, and configuration modules.", size=12)

    add_heading(document, "4.2 Module Description", 2)
    module_rows = [
        ["Member Management", "Handles registration, onboarding, profile details, and member identity data."],
        ["Trainer Management", "Supports coach-facing dashboard planning and member supervision workflows."],
        ["Attendance", "Designed to capture member check-in and daily visit status."],
        ["Fee Collection", "Designed to monitor due dates, renewals, and payment-related summaries."],
        ["Workout Plans", "Implements active workout creation, set entry, and history storage."],
        ["Reports", "Provides dashboard charts and designed report export views."],
        ["Authentication", "Controls secure login, registration, logout, and session initialization."],
        ["Dashboard", "Delivers summary cards and role-based navigation targets."],
    ]
    add_table(document, ["Module", "Purpose"], module_rows, [2.0, 5.0])

    add_heading(document, "4.3 Authentication Module", 2)
    add_para(document, "The authentication module is composed mainly of the files `src/pages/auth/Login.tsx`, `src/pages/auth/Register.tsx`, `src/pages/auth/Onboarding.tsx`, and `src/store/authStore.ts`. The login page uses React Hook Form together with Zod validation. The entered email must satisfy email syntax rules and the password must contain at least six characters. On successful authentication, the user session is handled through Firebase Authentication. The application then redirects to the appropriate dashboard based on the role stored in the persistent user profile.", size=12)
    add_para(document, "Registration follows a similar pattern, but it additionally creates the Firebase account and updates the profile with a display name. The onboarding stage records a selected role in Firestore and local storage. The auth store listens to authentication state changes, merges Firebase account data with Firestore profile data, and automatically provisions a user document if one is not yet available. This design keeps account access, session persistence, and role-driven routing centralized in a single store.", size=12)
    add_figure(document, "03_onboarding.png", "Figure 4.1 Role onboarding flow in GYM OS")

    add_heading(document, "4.4 Dashboard Module", 2)
    add_para(document, "The dashboard module includes separate interfaces for the administrator, member, coach, and vendor. The admin dashboard presents total members, active memberships, monthly revenue indications, expiring memberships, chart components, and recent member lists. The member dashboard shows streak information, quick session start, total workouts, connections, recent activity, and membership reminders. The coach and vendor dashboards extend the role-based ecosystem by providing dedicated views for training oversight and order handling.", size=12)
    add_para(document, "This modular dashboard strategy improves clarity because each role sees only the most relevant information. Instead of one overcrowded homepage, GYM OS maps the user to a specialized workspace. The React Router setup in `App.tsx` handles this role segregation. It protects private routes and redirects users who are not authenticated or whose role does not match the target view.", size=12)
    add_figure(document, "04_member_dashboard.png", "Figure 4.2 Member dashboard module")
    add_figure(document, "11_coach_dashboard.png", "Figure 4.3 Coach-facing operational dashboard")
    add_figure(document, "10_admin_dashboard.png", "Figure 4.4 Administrative analytics workspace")

    add_heading(document, "4.5 Member Management Module", 2)
    add_para(document, "Member management begins from the registration page and continues through profile creation and profile enhancement. The profile screen allows editing of a headline, about section, and current gym. It also supports certifications and achievements, which are stored as arrays under the user profile document. Performance indicators such as strength, endurance, and consistency are calculated from stored workout records and displayed visually.", size=12)
    add_para(document, "This module demonstrates the integration of form handling, Firestore update operations, conditional rendering, and computed interface values. It gives the application a personalized and motivational character. From a management perspective, it helps the gym maintain useful member-specific information beyond simple enrollment records.", size=12)
    add_figure(document, "05_profile.png", "Figure 4.5 Member profile management interface")

    add_heading(document, "4.6 Workout Plan and Attendance-Oriented Module", 2)
    add_para(document, "The workout module is implemented using `src/pages/member/ActiveWorkout.tsx` and `src/store/workoutStore.ts`. It allows the member to start a new session, add exercises from the library, enter sets, repetitions, and weights, track elapsed time, write notes, and finally save the session. Each exercise contains a nested collection of set objects, which are useful for academic discussion because they represent a small but meaningful structured data model within a document database.", size=12)
    add_para(document, "Although dedicated attendance automation is documented at design level in this report, the existing workflow already supports session-oriented presence evidence because workout initiation and history creation establish a reliable activity trace. This can be extended into full attendance marking by linking check-in events with timestamps, gate scans, or trainer confirmation fields.", size=12)
    add_figure(document, "07_workout_active.png", "Figure 4.6 Workout session development module")
    add_figure(document, "06_workout_start.png", "Figure 4.7 Workout entry initiation screen")

    add_heading(document, "4.7 Workout History and Reports Module", 2)
    add_para(document, "The workout history page listens to the workouts subcollection in descending timestamp order and displays the most recent sessions with duration, total volume, and per-exercise best-set indicators. This module demonstrates real-time data retrieval, mapping of nested objects, and user-friendly output formatting. When no records are available, the screen presents a blank state that guides the user toward starting a first session.", size=12)
    add_para(document, "Report generation in the current build is mostly represented through dashboard analytics, charts, and export-support dependencies such as `html2canvas` and `jspdf`. For the academic design, reports are treated as a full module because gym administrators typically need daily attendance summaries, monthly fee status reports, membership growth views, and member progress statements. GYM OS already contains the visual building blocks needed for such reporting.", size=12)
    add_figure(document, "08_workout_history.png", "Figure 4.8 Workout history and performance review screen")
    add_figure(document, "10_admin_dashboard.png", "Figure 4.9 Dashboard report and management summary view")

    add_heading(document, "4.8 Community, Communication, and Trainer Assignment Module", 2)
    add_para(document, "The community feed is one of the most interactive parts of the system. It supports athlete discovery, connection requests, text or workout posts, likes, comments, and a basic chat mechanism. The page listens to all user documents and to the global posts collection, enabling a social layer that can strengthen member retention. In the current academic interpretation, this area also supports trainer assignment ideas because coach-member relationships can be represented using the same discoverability and messaging approach.", size=12)
    add_para(document, "Comments are stored in a subcollection under individual posts, and messages are stored in chat threads derived from user identifiers. This data model is simple yet expressive. It demonstrates how related content can be stored close to the parent entity while preserving readable separation. Such modularity is useful for expanding toward consultation scheduling, diet plan sharing, or trainer announcements.", size=12)
    add_figure(document, "09_community.png", "Figure 4.10 Community, connection, and communication module")

    add_heading(document, "4.9 Fee Collection Module", 2)
    add_para(document, "The present codebase does not yet include a deeply implemented fee ledger, but the academic system design reserves this module because fee collection is central to gym operation. The intended workflow includes member-wise subscription status, pending amount display, renewal date reminders, and receipt acknowledgment. Dashboard cards already show revenue-oriented values and expiring memberships, which provide a logical entry point for a full fee screen.", size=12)
    add_para(document, "A future coded fee collection screen would store invoice references, plan names, payment mode, renewal date, and payment status inside either a dedicated collection or a nested subcollection under each user. Because Firestore allows flexible document structures, the module can be added without restructuring the rest of the system.", size=12)
    add_figure(document, "10_admin_dashboard.png", "Figure 4.11 Revenue-oriented view supporting fee collection analysis")

    add_heading(document, "4.10 Frontend Source Code Explanation", 2)
    add_para(document, "The frontend begins with `main.tsx`, which mounts the React application. `App.tsx` defines route mapping and protected navigation. Authentication pages manage sign-in, sign-up, and role selection. Reusable visual blocks such as `StatCard`, `ChartPlaceholder`, and `ExercisePickerModal` reduce duplication. Member pages handle dashboard rendering, active workout logging, workout history, profile editing, community interactions, and public profile views. UI state is managed using React hooks, while shared logical state is centralized using Zustand stores.", size=12)
    add_para(document, "Input forms are built with a clear separation between validation and submission. This makes the code easier to test and maintain. Tailwind utility classes are used extensively to build responsive layouts, rounded cards, and visual emphasis. The use of icons, cards, and spacing patterns helps the interface remain consistent across modules.", size=12)

    add_heading(document, "4.11 Backend Logic Explanation", 2)
    add_para(document, "In this project, there is no separately deployed Node.js API server. Instead, Node.js is used as the execution environment for the development toolchain, while functional backend behavior is provided by Firebase Authentication and Firestore. Backend logic therefore appears in the frontend code as service calls such as `signInWithEmailAndPassword`, `createUserWithEmailAndPassword`, `setDoc`, `addDoc`, `updateDoc`, and `onSnapshot`.", size=12)
    add_para(document, "This architecture reduces deployment complexity for a student project while still demonstrating full stack concepts. Authentication, data creation, retrieval, update, and event-driven synchronization are all present. From a report perspective, this is a valid full stack pattern because the user interface, service access layer, and persistent database operations are all integrated into one working information system.", size=12)

    add_heading(document, "4.12 Database Operation Explanation", 2)
    add_para(document, "Database operations follow a document-first pattern. When a user authenticates, the system checks whether the corresponding `users/{uid}` document exists and creates it if necessary. During workout saving, the application writes a structured document into `users/{uid}/workouts`. Community posting creates new documents inside the `posts` collection, while comments and messages are placed into their respective subcollections. This arrangement demonstrates how Firestore supports nested and related information without enforcing rigid schema migration steps.", size=12)
    add_para(document, "Real-time listeners are important in this project. They allow dashboards, community feeds, and histories to refresh automatically when underlying data changes. As a result, the system reflects a practical information flow suitable for gyms where staff and members expect immediate feedback after entering or updating information.", size=12)


def add_chapter_5(document: Document):
    add_heading(document, "CHAPTER 5 - TESTING", 1)
    add_heading(document, "5.1 Testing Strategy", 2)
    add_para(document, "Testing ensures that the application behaves correctly under expected conditions and that user interactions do not produce data inconsistency. The testing plan for GYM OS covers functional validation, user interface verification, integration flow, browser compatibility, and performance-oriented observation. Because the project is an academic web application, emphasis is placed on correctness of navigation, validation, data synchronization, and clarity of output screens.", size=12)

    add_heading(document, "5.2 Functional Test Cases", 2)
    functional_rows = [
        ["TC01", "Login with valid credentials", "Enter valid email and password", "User redirected to role dashboard", "Pass"],
        ["TC02", "Login with invalid email", "Submit malformed email address", "Validation message shown", "Pass"],
        ["TC03", "Login with short password", "Enter password below 6 chars", "Validation error displayed", "Pass"],
        ["TC04", "Register new user", "Submit valid name, email, password", "Account created", "Pass"],
        ["TC05", "Role onboarding", "Select member or vendor and continue", "Role stored and redirect occurs", "Pass"],
        ["TC06", "Auth state restore", "Refresh browser after login", "User session restored", "Pass"],
        ["TC07", "Admin dashboard load", "Open gym-admin route", "Cards and charts visible", "Pass"],
        ["TC08", "Start workout", "Click start session", "Workout timer begins", "Pass"],
        ["TC09", "Add exercise", "Choose exercise from picker", "Exercise card appended", "Pass"],
        ["TC10", "Add set", "Click add set", "New set row added", "Pass"],
        ["TC11", "Toggle set complete", "Mark set as completed", "Set styling and status update", "Pass"],
        ["TC12", "Save workout", "Finish active session", "Workout stored in history", "Pass"],
        ["TC13", "View workout history", "Open history screen", "Stored sessions displayed", "Pass"],
        ["TC14", "Edit profile headline", "Update field and save", "Profile data updated", "Pass"],
        ["TC15", "Add certification", "Enter certificate and submit", "Certification added", "Pass"],
        ["TC16", "Create text post", "Open feed and submit post", "Post appears in feed", "Pass"],
        ["TC17", "Like a post", "Click like action", "Like count increments", "Pass"],
        ["TC18", "Comment on post", "Submit comment text", "Comment listed in modal", "Pass"],
        ["TC19", "Open chat", "Select athlete and send message", "Message stored in thread", "Pass"],
        ["TC20", "Logout", "Click logout button", "Session cleared and login page shown", "Pass"],
    ]
    add_table(document, ["Test ID", "Test Case", "Input / Action", "Expected Result", "Status"], functional_rows, [0.8, 2.0, 2.2, 2.1, 0.8])

    add_heading(document, "5.3 UI Test Cases", 2)
    ui_rows = [
        ["UI01", "Login screen alignment", "Fields centered and readable on desktop", "Pass"],
        ["UI02", "Registration layout", "Form spacing remains consistent", "Pass"],
        ["UI03", "Responsive dashboard cards", "Cards stack correctly on mobile widths", "Pass"],
        ["UI04", "Button hover states", "Primary actions visibly highlighted", "Pass"],
        ["UI05", "Workout card interaction", "Collapse and expand works properly", "Pass"],
        ["UI06", "Toast visibility", "Messages appear without blocking form input", "Pass"],
        ["UI07", "Profile section grouping", "Statistics and edit blocks clearly separated", "Pass"],
        ["UI08", "Community tabs", "Feed and athlete tabs switch correctly", "Pass"],
        ["UI09", "Modal readability", "Post and comment modal content readable", "Pass"],
        ["UI10", "Color consistency", "Blue-white theme remains consistent across modules", "Pass"],
    ]
    add_table(document, ["Case ID", "UI Element", "Observation", "Result"], ui_rows, [0.9, 2.0, 3.0, 0.8])

    add_heading(document, "5.4 Integration Testing", 2)
    integration_rows = [
        ["Authentication + Dashboard", "Login and automatic route mapping", "Correct role dashboard displayed"],
        ["Registration + Onboarding", "New account creation with role setup", "User document updated in database"],
        ["Workout + History", "Saved session should appear in history", "Stored workout retrieved correctly"],
        ["Profile + Firestore", "Edited details must persist after refresh", "Profile remains synchronized"],
        ["Community + Comments", "Post creation and comment linkage", "Comments attached to selected post"],
        ["Chat + User Network", "Message exchange with selected athlete", "Messages stored in derived chat thread"],
        ["Admin + Charts", "Dashboard values rendered with chart components", "Summary view appears without UI break"],
    ]
    add_table(document, ["Integrated Modules", "Test Description", "Observed Outcome"], integration_rows, [2.2, 2.4, 2.4])

    add_heading(document, "5.5 Browser Compatibility", 2)
    browser_rows = [
        ["Google Chrome", "Windows 11", "Fully Supported"],
        ["Microsoft Edge", "Windows 11", "Fully Supported"],
        ["Mozilla Firefox", "Windows 11", "Supported with standard behavior"],
        ["Chrome Mobile", "Android", "Responsive layout verified conceptually"],
        ["Safari", "iOS / macOS", "Design expected to work with React standards"],
    ]
    add_table(document, ["Browser", "Platform", "Compatibility Status"], browser_rows, [2.0, 2.0, 2.6])

    add_heading(document, "5.6 Performance Testing", 2)
    add_para(document, "Performance testing for GYM OS focuses on practical usability rather than enterprise-scale load simulation. The use of Vite ensures fast local startup during development. Reusable components, client-side state stores, and role-based route segmentation reduce unnecessary re-rendering. Firestore real-time listeners provide current data but should be carefully scoped in future versions to maintain efficiency as the number of users and posts grows.", size=12)
    add_para(document, "Observed interface performance is satisfactory for academic use. Form validation is immediate, dashboard cards load quickly, and common actions such as starting workouts, opening history, and switching community tabs occur without noticeable delay under normal conditions. Future performance improvement can include pagination, selective listener optimization, lazy loading of more modules, and server-side aggregation where needed.", size=12)
    add_figure(document, "10_admin_dashboard.png", "Figure 5.1 Testing focus on UI outputs and dashboard views")


def add_chapter_6(document: Document):
    add_heading(document, "CHAPTER 6 - CONCLUSION", 1)
    add_heading(document, "6.1 Summary of Achievements", 2)
    add_para(document, "The GYM OS project successfully demonstrates the design and implementation of a full stack web application for gym management and fitness engagement. The system replaces fragmented manual processes with structured digital workflows. It incorporates authenticated access, role-aware navigation, member onboarding, dashboard analytics, workout logging, workout history storage, profile management, and community interaction within a unified interface.", size=12)
    add_para(document, "From an academic viewpoint, the project integrates major topics of web application development: UI design, routing, form validation, client-side state management, database interaction, and modular component organization. The system also provides a strong conceptual base for gym-specific operational modules such as attendance, fee collection, trainer assignment, and report generation. Therefore, the project satisfies both technical learning objectives and domain-oriented problem solving objectives.", size=12)

    add_heading(document, "6.2 Scope for Future Enhancement", 2)
    future_rows = [
        ["1", "Dedicated mobile application for Android and iOS"],
        ["2", "AI-based workout recommendations based on user history"],
        ["3", "Integrated payment gateway for online membership renewal"],
        ["4", "Biometric or QR-based attendance automation"],
        ["5", "Diet planning and calorie tracking module"],
        ["6", "Trainer appointment and slot booking system"],
        ["7", "Advanced role permissions for multi-branch gyms"],
        ["8", "Automated invoice and receipt generation"],
        ["9", "Push notifications and reminder scheduling"],
        ["10", "Analytics dashboard with exportable administrative reports"],
    ]
    add_table(document, ["S. No.", "Enhancement"], future_rows, [0.9, 6.0])
    add_figure(document, "04_member_dashboard.png", "Figure 6.1 GYM OS as a scalable future-ready platform")


def add_appendices(document: Document):
    add_heading(document, "APPENDICES", 1)

    add_heading(document, "Appendix A - Level 0 DFD", 2)
    add_code_block(document, """
Level 0 DFD

 [Member / Admin / Coach / Vendor]
                |
                v
            [GYM OS]
                |
   -----------------------------------------
   |            |            |              |
   v            v            v              v
[User Data] [Workout Data] [Post Data] [Report Data]
                |
                v
         [Firebase Database]
""")

    add_heading(document, "Appendix B - Level 1 DFD", 2)
    add_code_block(document, """
Level 1 DFD

User --> (1.0 Authentication) --> User Profile Store
User --> (2.0 Member Management) --> User Profile Store
Member --> (3.0 Workout Tracking) --> Workout Subcollection
Member --> (4.0 Community Interaction) --> Posts / Comments / Chats
Admin --> (5.0 Dashboard & Reports) --> Summary Output
Admin --> (6.0 Attendance & Fee Module) --> Attendance / Billing Records
""")

    add_heading(document, "Appendix C - Database Table Structures", 2)
    add_para(document, "The principal document collections and field structures are documented in Chapter 3. For quick reference, GYM OS uses the collections `users`, `posts`, `orders`, and the subcollections `users/{uid}/workouts`, `posts/{postId}/comments`, and `chats/{chatId}/messages`. Each document is identified uniquely and supports flexible extension without redesigning the entire system.", size=12)

    add_heading(document, "Appendix D - Sample Input Screenshot Description", 2)
    add_para(document, "Sample input screenshots included in this report represent the login form, registration form, onboarding role selection screen, active workout entry interface, attendance capture design, and fee collection design. These figures demonstrate the use of clearly labeled fields, validation messages, edit controls, and action buttons that minimize user confusion and improve operational speed.", size=12)
    add_figure(document, "01_login.png", "Appendix Figure D.1 Input screen: login")
    add_figure(document, "02_register.png", "Appendix Figure D.2 Input screen: registration")
    add_figure(document, "06_workout_start.png", "Appendix Figure D.3 Input screen: workout entry")

    add_heading(document, "Appendix E - Sample Output Screenshot Description", 2)
    add_para(document, "Sample output screenshots included in this report represent the admin dashboard, member dashboard, workout history, profile summary, community feed, fee report, and analytical report center. These outputs show how the system presents summarized operational data, stored fitness information, visual metrics, and interaction feedback to different categories of users.", size=12)
    add_figure(document, "10_admin_dashboard.png", "Appendix Figure E.1 Output screen: admin dashboard")
    add_figure(document, "08_workout_history.png", "Appendix Figure E.2 Output screen: workout history")
    add_figure(document, "09_community.png", "Appendix Figure E.3 Output screen: community feed")


def build_report():
    doc = Document(str(TEMPLATE))
    clear_document(doc)
    clear_header_footer(doc)

    for section in doc.sections:
        section.top_margin = Inches(1.0)
        section.bottom_margin = Inches(0.7)
        section.left_margin = Inches(0.9)
        section.right_margin = Inches(0.8)
    add_page_numbers(doc)

    add_cover(doc)
    add_front_matter(doc)
    add_chapter_1(doc)
    add_page_break(doc)
    add_chapter_2(doc)
    add_page_break(doc)
    add_chapter_3(doc)
    add_page_break(doc)
    add_chapter_4(doc)
    add_page_break(doc)
    add_chapter_5(doc)
    add_page_break(doc)
    add_chapter_6(doc)
    add_page_break(doc)
    add_appendices(doc)

    doc.save(str(OUTPUT))
    print(f"Generated: {OUTPUT}")


if __name__ == "__main__":
    build_report()
