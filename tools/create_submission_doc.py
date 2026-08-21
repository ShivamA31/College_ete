from docx import Document
from docx.shared import Inches, Pt, RGBColor
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.enum.table import WD_TABLE_ALIGNMENT, WD_CELL_VERTICAL_ALIGNMENT
from docx.enum.section import WD_SECTION
from docx.oxml import OxmlElement
from docx.oxml.ns import qn

OUT = r"C:\College_Event\2647248.docx"

doc = Document()
sec = doc.sections[0]
sec.top_margin = Inches(0.65)
sec.bottom_margin = Inches(0.6)
sec.left_margin = Inches(0.75)
sec.right_margin = Inches(0.75)

styles = doc.styles
styles['Normal'].font.name = 'Calibri'
styles['Normal']._element.rPr.rFonts.set(qn('w:eastAsia'), 'Calibri')
styles['Normal'].font.size = Pt(10.5)
for name, size, color in [('Title', 22, '1F4E79'), ('Heading 1', 15, '1F4E79'), ('Heading 2', 12, '1F4E79')]:
    style = styles[name]
    style.font.name = 'Calibri'
    style.font.size = Pt(size)
    style.font.color.rgb = RGBColor.from_string(color)

def shade(cell, color):
    tcPr = cell._tc.get_or_add_tcPr()
    shd = OxmlElement('w:shd'); shd.set(qn('w:fill'), color); tcPr.append(shd)

def border(cell, color='8FAADC', size='10'):
    tcPr = cell._tc.get_or_add_tcPr(); borders = tcPr.first_child_found_in('w:tcBorders')
    if borders is None:
        borders = OxmlElement('w:tcBorders'); tcPr.append(borders)
    for edge in ('top', 'left', 'bottom', 'right'):
        tag = 'w:' + edge; el = borders.find(qn(tag))
        if el is None: el = OxmlElement(tag); borders.append(el)
        el.set(qn('w:val'), 'single'); el.set(qn('w:sz'), size); el.set(qn('w:color'), color)

def add_page_number(paragraph):
    paragraph.alignment = WD_ALIGN_PARAGRAPH.CENTER
    paragraph.add_run('Page ')
    fld = OxmlElement('w:fldSimple'); fld.set(qn('w:instr'), 'PAGE')
    paragraph._p.append(fld)

for section in doc.sections:
    footer = section.footer.paragraphs[0]
    add_page_number(footer)

def page_break(): doc.add_page_break()

def centered(text, size=None, bold=False, color=None, space_after=0):
    p = doc.add_paragraph(); p.alignment = WD_ALIGN_PARAGRAPH.CENTER
    r = p.add_run(text); r.bold = bold
    if size: r.font.size = Pt(size)
    if color: r.font.color.rgb = RGBColor.from_string(color)
    p.paragraph_format.space_after = Pt(space_after)
    return p

def screenshot_block(number, title, caption):
    doc.add_heading(f'Screenshot {number} — {title}', level=2)
    table = doc.add_table(rows=1, cols=1)
    table.alignment = WD_TABLE_ALIGNMENT.CENTER
    cell = table.cell(0, 0)
    cell.vertical_alignment = WD_CELL_VERTICAL_ALIGNMENT.CENTER
    shade(cell, 'F7F9FC'); border(cell)
    cell.height = Inches(2.65)
    p = cell.paragraphs[0]; p.alignment = WD_ALIGN_PARAGRAPH.CENTER
    p.paragraph_format.space_before = Pt(66)
    r = p.add_run('INSERT EXECUTED OUTPUT\nSCREENSHOT HERE')
    r.bold = True; r.font.size = Pt(13); r.font.color.rgb = RGBColor(89, 89, 89)
    p2 = doc.add_paragraph(); p2.alignment = WD_ALIGN_PARAGRAPH.CENTER
    run = p2.add_run(caption); run.italic = True; run.font.size = Pt(10)
    doc.add_paragraph().paragraph_format.space_after = Pt(4)

# Title page
doc.add_paragraph().paragraph_format.space_after = Pt(85)
centered('CAMPUS EVENT & WORKSHOP', 22, True, '1F4E79', 4)
centered('MANAGEMENT SYSTEM', 22, True, '1F4E79', 28)
centered('Lab Submission', 13, False, '595959', 55)
details = doc.add_table(rows=5, cols=2)
details.alignment = WD_TABLE_ALIGNMENT.CENTER
details.autofit = False
for i, (key, value) in enumerate([('Name', 'Shivam Agarwal'), ('Roll Number', '2647248'), ('Course', 'MCA'), ('Section', 'B'), ('Teacher', 'Dr. Vijay')]):
    details.cell(i,0).width=Inches(1.65); details.cell(i,1).width=Inches(3.8)
    details.cell(i,0).text = key; details.cell(i,1).text = value
    shade(details.cell(i,0), 'D9EAF7'); border(details.cell(i,0)); border(details.cell(i,1))
    for run in details.cell(i,0).paragraphs[0].runs: run.bold=True
doc.add_paragraph().paragraph_format.space_after = Pt(45)
centered('React.js | JavaScript | Tailwind CSS | Node.js | Express.js | MongoDB', 10.5, False, '595959')
page_break()

# Flowchart
doc.add_heading('Implementation Flowchart', level=1)
doc.add_paragraph('The following flow was followed during implementation.', style='Normal')
flow = ['START', 'Install Dependencies', 'Create React Frontend', 'Create Express Server', 'Connect MongoDB', 'Create User, Event and Registration Models', 'Implement Authentication', 'Implement Event CRUD APIs', 'Implement Event Registration', 'Implement Search, Filter and Sort', 'Create React Components and Pages', 'Implement Routing', 'Add Form Validation', 'Implement Event Status and Seat Availability', 'Add Admin Dashboard and Statistics', 'Apply Tailwind CSS and Responsive UI', 'Test Application', 'END']
for i, item in enumerate(flow):
    t=doc.add_table(rows=1, cols=1); t.alignment=WD_TABLE_ALIGNMENT.CENTER
    c=t.cell(0,0); c.width=Inches(5.7); c.vertical_alignment=WD_CELL_VERTICAL_ALIGNMENT.CENTER
    c.text=item; border(c, '5B9BD5', '8'); shade(c, 'EAF2F8' if item not in ('START','END') else 'D9EAD3')
    p=c.paragraphs[0];p.alignment=WD_ALIGN_PARAGRAPH.CENTER;p.paragraph_format.space_after=Pt(0);p.paragraph_format.space_before=Pt(0)
    if item in ('START','END'): p.runs[0].bold=True
    if i != len(flow)-1:
        p=doc.add_paragraph('↓');p.alignment=WD_ALIGN_PARAGRAPH.CENTER;p.paragraph_format.space_after=Pt(0);p.paragraph_format.space_before=Pt(0)
page_break()

# Features
doc.add_heading('Implemented Features', level=1)
doc.add_paragraph('The main features included in the submitted application are listed below.')
features=['Student/Admin Login','Event CRUD','Search & Filter','Event Registration','Registration Cancellation','Seat Availability','Event Status Lifecycle','Pagination','My Registrations','Admin Dashboard','Statistics','Responsive UI']
table=doc.add_table(rows=1, cols=2);table.style='Table Grid';table.alignment=WD_TABLE_ALIGNMENT.CENTER
table.rows[0].cells[0].text='Feature';table.rows[0].cells[1].text='Implemented'
for c in table.rows[0].cells:
    shade(c,'1F4E79')
    for r in c.paragraphs[0].runs:r.bold=True;r.font.color.rgb=RGBColor(255,255,255)
for f in features:
    cells=table.add_row().cells;cells[0].text=f;cells[1].text='Yes'
page_break()

# Screenshot pages (two per page, last separate if needed)
screens = [
 ('Login Page','Figure 1: Login Page'), ('Student Event Listing','Figure 2: Student Event Listing Page'),
 ('Search / Filter / Sort','Figure 3: Event Search, Filter and Sort'), ('Event Details','Figure 4: Event Details Page'),
 ('Event Registration','Figure 5: Successful Event Registration'), ('My Registrations','Figure 6: My Registrations'),
 ('Admin Dashboard','Figure 7: Admin Dashboard'), ('Create Event','Figure 8: Create Event'),
 ('Edit Event','Figure 9: Edit Event'), ('Event Management / Delete','Figure 10: Event Management'),
 ('Registration Statistics','Figure 11: Registration Statistics'), ('Responsive Mobile Interface','Figure 12: Responsive Mobile Interface')]
for index, (title, caption) in enumerate(screens, 1):
    screenshot_block(index, title, caption)
    if index % 2 == 0 and index != len(screens): page_break()
page_break()

doc.add_heading('Result', level=1)
doc.add_paragraph('The Campus Event & Workshop Management System was implemented using React.js, Node.js, Express.js and MongoDB with student registration, event management and administrative functionality.')

doc.core_properties.title = 'Campus Event & Workshop Management System'
doc.core_properties.author = 'Shivam Agarwal'
doc.save(OUT)
print(OUT)
