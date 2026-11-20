import os
import sys
import pptx
from pptx.util import Inches, Pt
from pptx.enum.text import PP_ALIGN, MSO_ANCHOR
from pptx.enum.shapes import MSO_SHAPE
from pptx.dml.color import RGBColor

def create_presentation():
    template_path = "/Users/amritapati/.gemini/antigravity/brain/3b2e65f8-d11c-4ba4-afb6-e1dbf24b0524/.user_uploaded/media_1795207210460_9962cd21.pptx"
    prs = pptx.Presentation(template_path)
    
    # Color Palette Definition
    C_NAVY = RGBColor(15, 23, 42)          # #0F172A - Deep slate navy
    C_SLATE = RGBColor(30, 41, 59)        # #1E293B - Slate dark
    C_BLUE = RGBColor(29, 78, 216)        # #1D4ED8 - Royal blue
    C_VIBRANT_BLUE = RGBColor(37, 99, 235)# #2563EB - Accent blue
    C_LIGHT_BLUE = RGBColor(239, 246, 255)# #EFF6FF - Light blue tint
    C_EMERALD = RGBColor(5, 150, 105)     # #059669 - Green
    C_LIGHT_GREEN = RGBColor(240, 253, 244)# #F0FDF4 - Green tint
    C_CRIMSON = RGBColor(220, 38, 38)     # #DC2626 - Red
    C_LIGHT_RED = RGBColor(254, 242, 242) # #FEF2F2 - Red tint
    C_AMBER = RGBColor(217, 119, 6)       # #D97706 - Amber
    C_LIGHT_AMBER = RGBColor(254, 243, 199)# #FEF3C7 - Amber tint
    C_PURPLE = RGBColor(124, 58, 237)     # #7C3AED - Purple
    C_LIGHT_PURPLE = RGBColor(250, 245, 255)# #FAF5FF - Purple tint
    C_DARK_TEXT = RGBColor(15, 23, 42)    # #0F172A - Dark text
    C_BODY_TEXT = RGBColor(51, 65, 85)    # #334155 - Body text
    C_MUTED = RGBColor(100, 116, 139)     # #64748B - Muted text
    C_BORDER = RGBColor(226, 232, 240)    # #E2E8F0 - Border line
    C_BORDER_DARK = RGBColor(203, 213, 225)# #CBD5E1 - Accent border
    C_WHITE = RGBColor(255, 255, 255)     # #FFFFFF - Pure white
    C_OFFWHITE = RGBColor(248, 250, 252)  # #F8FAFC - Soft slate offwhite

    FONT_TITLE = "Calibri"
    FONT_BODY = "Calibri"

    def add_header(slide, section_tag, title_text, subtitle_text=""):
        line = slide.shapes.add_shape(MSO_SHAPE.RECTANGLE, Inches(0), Inches(0), Inches(13.333), Inches(0.08))
        line.fill.solid()
        line.fill.fore_color.rgb = C_BLUE
        line.line.fill.background()

        tb_tag = slide.shapes.add_textbox(Inches(0.8), Inches(0.18), Inches(11.7), Inches(0.28))
        tf_tag = tb_tag.text_frame
        tf_tag.word_wrap = True
        tf_tag.margin_left = tf_tag.margin_top = tf_tag.margin_right = tf_tag.margin_bottom = 0
        p_tag = tf_tag.paragraphs[0]
        p_tag.text = f"{section_tag.upper()}  |  DEPARTMENT OF COMPUTER ENGINEERING, FR. CRCE"
        p_tag.font.name = FONT_BODY
        p_tag.font.size = Pt(9.5)
        p_tag.font.bold = True
        p_tag.font.color.rgb = C_BLUE

        tb_title = slide.shapes.add_textbox(Inches(0.8), Inches(0.44), Inches(11.7), Inches(0.55))
        tf_title = tb_title.text_frame
        tf_title.word_wrap = True
        tf_title.margin_left = tf_title.margin_top = tf_title.margin_right = tf_title.margin_bottom = 0
        p_title = tf_title.paragraphs[0]
        p_title.text = title_text
        p_title.font.name = FONT_TITLE
        p_title.font.size = Pt(21)
        p_title.font.bold = True
        p_title.font.color.rgb = C_NAVY

        if subtitle_text:
            tb_sub = slide.shapes.add_textbox(Inches(0.8), Inches(0.96), Inches(11.7), Inches(0.32))
            tf_sub = tb_sub.text_frame
            tf_sub.word_wrap = True
            tf_sub.margin_left = tf_sub.margin_top = tf_sub.margin_right = tf_sub.margin_bottom = 0
            p_sub = tf_sub.paragraphs[0]
            p_sub.text = subtitle_text
            p_sub.font.name = FONT_BODY
            p_sub.font.size = Pt(10.5)
            p_sub.font.color.rgb = C_MUTED

    def add_footer(slide, slide_num, total_slides=17):
        sep = slide.shapes.add_shape(MSO_SHAPE.RECTANGLE, Inches(0.8), Inches(7.05), Inches(11.733), Inches(0.015))
        sep.fill.solid()
        sep.fill.fore_color.rgb = C_BORDER
        sep.line.fill.background()

        tb = slide.shapes.add_textbox(Inches(0.8), Inches(7.12), Inches(11.733), Inches(0.28))
        tf = tb.text_frame
        tf.word_wrap = True
        tf.margin_left = tf.margin_top = tf.margin_right = tf.margin_bottom = 0
        p = tf.paragraphs[0]
        
        run_date = p.add_run()
        run_date.text = "BE Seminar ISE-2 Evaluation  |  17-11-2026"
        run_date.font.name = FONT_BODY
        run_date.font.size = Pt(9)
        run_date.font.color.rgb = C_MUTED
        
        run_center = p.add_run()
        run_center.text = "                       Fr. Conceicao Rodrigues College of Engineering, Bandra (W)                       "
        run_center.font.name = FONT_BODY
        run_center.font.size = Pt(9)
        run_center.font.color.rgb = C_MUTED
        
        run_num = p.add_run()
        run_num.text = f"Slide {slide_num} of {total_slides}"
        run_num.font.name = FONT_BODY
        run_num.font.size = Pt(9)
        run_num.font.bold = True
        run_num.font.color.rgb = C_BLUE

    def add_card(slide, left, top, width, height, bg_color=C_WHITE, border_color=C_BORDER):
        card = slide.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, left, top, width, height)
        card.fill.solid()
        card.fill.fore_color.rgb = bg_color
        if border_color:
            card.line.color.rgb = border_color
            card.line.width = Pt(1.2)
        else:
            card.line.fill.background()
        return card

    # Helper to add a blank slide
    def create_content_slide(section_tag, title_text, subtitle_text, slide_num):
        blank_layout = prs.slide_layouts[6]
        slide = prs.slides.add_slide(blank_layout)
        add_header(slide, section_tag, title_text, subtitle_text)
        add_footer(slide, slide_num, 17)
        return slide

    # =========================================================================
    # SLIDE 1: TITLE SLIDE (Official Format)
    # =========================================================================
    slide1 = prs.slides[0]
    for shp in list(slide1.shapes):
        sp = shp._element
        sp.getparent().remove(sp)

    # Top accent line
    tline = slide1.shapes.add_shape(MSO_SHAPE.RECTANGLE, Inches(0), Inches(0), Inches(13.333), Inches(0.1))
    tline.fill.solid()
    tline.fill.fore_color.rgb = C_BLUE
    tline.line.fill.background()

    # College & Department Banner
    tb_inst = slide1.shapes.add_textbox(Inches(0.8), Inches(0.35), Inches(11.733), Inches(0.7))
    tf_inst = tb_inst.text_frame
    tf_inst.word_wrap = True
    tf_inst.margin_left = tf_inst.margin_top = tf_inst.margin_right = tf_inst.margin_bottom = 0
    p1 = tf_inst.paragraphs[0]
    p1.text = "Fr. Conceicao Rodrigues College of Engineering"
    p1.font.name = "Times New Roman"
    p1.font.size = Pt(20)
    p1.font.bold = True
    p1.font.color.rgb = C_NAVY
    p1.alignment = PP_ALIGN.CENTER
    
    p2 = tf_inst.add_paragraph()
    p2.text = "Department of Computer Engineering  |  Bandra (West), Mumbai - 400050"
    p2.font.name = FONT_BODY
    p2.font.size = Pt(12)
    p2.font.color.rgb = C_MUTED
    p2.alignment = PP_ALIGN.CENTER

    # Badge: Evaluation
    badge = slide1.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, Inches(4.3), Inches(1.15), Inches(4.733), Inches(0.38))
    badge.fill.solid()
    badge.fill.fore_color.rgb = C_LIGHT_BLUE
    badge.line.color.rgb = C_BLUE
    badge.line.width = Pt(1)
    tf_b = badge.text_frame
    tf_b.margin_left = tf_b.margin_top = tf_b.margin_right = tf_b.margin_bottom = 0
    pb = tf_b.paragraphs[0]
    pb.text = "COURSE SEMINAR ISE-2 EVALUATION  |  AY 2026-27"
    pb.font.name = FONT_BODY
    pb.font.size = Pt(10.5)
    pb.font.bold = True
    pb.font.color.rgb = C_BLUE
    pb.alignment = PP_ALIGN.CENTER

    # Seminar Title Box
    title_box = slide1.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, Inches(0.8), Inches(1.68), Inches(11.733), Inches(1.75))
    title_box.fill.solid()
    title_box.fill.fore_color.rgb = C_OFFWHITE
    title_box.line.color.rgb = C_BORDER
    title_box.line.width = Pt(1.5)
    tf_title = title_box.text_frame
    tf_title.word_wrap = True
    tf_title.margin_left = Inches(0.4)
    tf_title.margin_right = Inches(0.4)
    tf_title.margin_top = Inches(0.2)
    
    pt1 = tf_title.paragraphs[0]
    pt1.text = "COMPARATIVE STUDY OF MACHINE LEARNING, DEEP LEARNING & EMERGING AI MODELS FOR FINANCIAL FRAUD DETECTION AND ANOMALY IDENTIFICATION"
    pt1.font.name = FONT_TITLE
    pt1.font.size = Pt(21)
    pt1.font.bold = True
    pt1.font.color.rgb = C_NAVY
    pt1.alignment = PP_ALIGN.CENTER

    pt2 = tf_title.add_paragraph()
    pt2.text = "Project Name: FraudLab — A Unified Empirical Evaluation & Real-Time Detection Platform"
    pt2.font.name = FONT_BODY
    pt2.font.size = Pt(12.5)
    pt2.font.bold = True
    pt2.font.color.rgb = C_VIBRANT_BLUE
    pt2.alignment = PP_ALIGN.CENTER

    # Presenter Card (Left)
    card_pres = add_card(slide1, Inches(0.8), Inches(3.6), Inches(4.3), Inches(1.7), C_WHITE, C_BORDER)
    tf_cp = card_pres.text_frame
    tf_cp.word_wrap = True
    tf_cp.margin_left = tf_cp.margin_right = Inches(0.25)
    tf_cp.margin_top = Inches(0.2)
    pc1 = tf_cp.paragraphs[0]
    pc1.text = "STUDENT DETAILS"
    pc1.font.name = FONT_BODY
    pc1.font.size = Pt(10)
    pc1.font.bold = True
    pc1.font.color.rgb = C_BLUE

    pc2 = tf_cp.add_paragraph()
    pc2.text = "Amrita Pati"
    pc2.font.name = FONT_TITLE
    pc2.font.size = Pt(16)
    pc2.font.bold = True
    pc2.font.color.rgb = C_NAVY

    pc3 = tf_cp.add_paragraph()
    pc3.text = "Roll No: 10210  |  Class: Computers A\nBE Semester VII  |  Student ID: 25SEM14CE01"
    pc3.font.name = FONT_BODY
    pc3.font.size = Pt(11)
    pc3.font.color.rgb = C_BODY_TEXT

    # College Logo (Center)
    if os.path.exists("crce_logo.png"):
        slide1.shapes.add_picture("crce_logo.png", Inches(5.35), Inches(3.65), Inches(2.63), Inches(1.6))

    # Mentor Card (Right)
    card_mentor = add_card(slide1, Inches(8.233), Inches(3.6), Inches(4.3), Inches(1.7), C_WHITE, C_BORDER)
    tf_cm = card_mentor.text_frame
    tf_cm.word_wrap = True
    tf_cm.margin_left = tf_cm.margin_right = Inches(0.25)
    tf_cm.margin_top = Inches(0.2)
    pm1 = tf_cm.paragraphs[0]
    pm1.text = "UNDER THE GUIDANCE OF"
    pm1.font.name = FONT_BODY
    pm1.font.size = Pt(10)
    pm1.font.bold = True
    pm1.font.color.rgb = C_BLUE

    pm2 = tf_cm.add_paragraph()
    pm2.text = "Dr. Sujata Deshmukh"
    pm2.font.name = FONT_TITLE
    pm2.font.size = Pt(16)
    pm2.font.bold = True
    pm2.font.color.rgb = C_NAVY

    pm3 = tf_cm.add_paragraph()
    pm3.text = "Professor\nDepartment of Computer Engineering\nFr. Conceicao Rodrigues College of Engineering"
    pm3.font.name = FONT_BODY
    pm3.font.size = Pt(10.5)
    pm3.font.color.rgb = C_BODY_TEXT

    # Footer banner on title slide
    f_box = slide1.shapes.add_shape(MSO_SHAPE.RECTANGLE, Inches(0.8), Inches(5.55), Inches(11.733), Inches(1.2))
    f_box.fill.solid()
    f_box.fill.fore_color.rgb = C_LIGHT_BLUE
    f_box.line.color.rgb = C_BORDER
    tf_fb = f_box.text_frame
    tf_fb.word_wrap = True
    tf_fb.margin_left = tf_fb.margin_right = Inches(0.3)
    tf_fb.margin_top = Inches(0.18)
    pfb1 = tf_fb.paragraphs[0]
    pfb1.text = "COMPREHENSIVE THREE-PARADIGM BENCHMARK ACROSS SEVEN IMPLEMENTED MODELS"
    pfb1.font.name = FONT_BODY
    pfb1.font.size = Pt(11)
    pfb1.font.bold = True
    pfb1.font.color.rgb = C_BLUE
    pfb1.alignment = PP_ALIGN.CENTER
    
    pfb2 = tf_fb.add_paragraph()
    pfb2.text = "Classical Machine Learning (Logistic Regression, Random Forest, XGBoost)  •  Deep Learning (LSTM, Autoencoder)\nEmerging AI (Graph Neural Network via k-NN Cosine Similarity, Prototypical Network Meta-Learning)"
    pfb2.font.name = FONT_BODY
    pfb2.font.size = Pt(10.5)
    pfb2.font.color.rgb = C_BODY_TEXT
    pfb2.alignment = PP_ALIGN.CENTER

    add_footer(slide1, 1, 17)

    # =========================================================================
    # SLIDE 2: OUTLINE
    # =========================================================================
    slide2 = prs.slides[1]
    for shp in list(slide2.shapes):
        sp = shp._element
        sp.getparent().remove(sp)

    add_header(slide2, "SEMINAR ROADMAP", "Presentation Outline", "Structured according to the official BE Seminar evaluation presentation format")

    outline_items = [
        ("1", "Abstract", "Executive summary of the comparative fraud study & FraudLab framework"),
        ("2", "Introduction", "Financial fraud crisis, 578:1 imbalance, and paradigm evolution"),
        ("3", "Literature Survey / Existing System References", "Critical analysis of 10 landmark papers & existing system limits"),
        ("4", "Comparative Study of Different Technical Papers", "Synthesis of prior research methodologies, strengths & research gap"),
        ("5", "Analysis / Framework / Algorithm of the Study", "Mathematical foundations: PR-AUC, SMOTE & 5-point leakage audit"),
        ("6", "Design Details Studied", "End-to-end FraudLab system architecture & engineering pipeline"),
        ("7", "Methodologies Used in the Study", "Algorithmic specifications of all 7 models across 3 AI paradigms"),
        ("8", "Proposal for the New Concept / Prototype", "Interactive workbench, empirical results (PR-AUC 1.000) & tiered defense"),
        ("9", "Conclusion", "Key research contributions and future full-corpus scaling directions"),
        ("10", "References (in Standard Citation Format)", "Standard IEEE academic citations of all reviewed publications"),
        ("11", "Publications / Certifications / Additional Documents", "Live platform demonstration, technical artifacts & acknowledgements")
    ]

    col1_left = Inches(0.8)
    col2_left = Inches(6.8)
    card_w = Inches(5.7)
    card_h = Inches(0.78)

    for i, (num, title, desc) in enumerate(outline_items[:6]):
        top_pos = Inches(1.4) + i * Inches(0.9)
        c = add_card(slide2, col1_left, top_pos, card_w, card_h, C_WHITE, C_BORDER)
        tf = c.text_frame
        tf.word_wrap = True
        tf.margin_left = Inches(0.18)
        tf.margin_top = Inches(0.12)
        tf.margin_right = Inches(0.18)
        p = tf.paragraphs[0]
        r_num = p.add_run()
        r_num.text = f"{num}.  "
        r_num.font.bold = True
        r_num.font.size = Pt(13)
        r_num.font.color.rgb = C_BLUE
        r_t = p.add_run()
        r_t.text = title
        r_t.font.bold = True
        r_t.font.size = Pt(12)
        r_t.font.color.rgb = C_NAVY
        
        p2 = tf.add_paragraph()
        p2.text = desc
        p2.font.size = Pt(9.5)
        p2.font.color.rgb = C_MUTED

    for i, (num, title, desc) in enumerate(outline_items[6:]):
        top_pos = Inches(1.4) + i * Inches(1.08)
        c = add_card(slide2, col2_left, top_pos, card_w, Inches(0.95), C_WHITE, C_BORDER)
        tf = c.text_frame
        tf.word_wrap = True
        tf.margin_left = Inches(0.18)
        tf.margin_top = Inches(0.14)
        tf.margin_right = Inches(0.18)
        p = tf.paragraphs[0]
        r_num = p.add_run()
        r_num.text = f"{num}.  "
        r_num.font.bold = True
        r_num.font.size = Pt(13)
        r_num.font.color.rgb = C_BLUE
        r_t = p.add_run()
        r_t.text = title
        r_t.font.bold = True
        r_t.font.size = Pt(12)
        r_t.font.color.rgb = C_NAVY
        
        p2 = tf.add_paragraph()
        p2.text = desc
        p2.font.size = Pt(9.5)
        p2.font.color.rgb = C_MUTED

    add_footer(slide2, 2, 17)

    # =========================================================================
    # SLIDE 3: 1. ABSTRACT
    # =========================================================================
    slide3 = create_content_slide("SECTION 1", "1. Abstract: Unified Comparative Fraud Detection", "Systematic empirical benchmarking across Classical ML, Deep Learning, and Emerging AI on severe class imbalance", 3)
    
    w_card = Inches(3.75)
    gap = Inches(0.24)
    h_card = Inches(4.3)
    
    # Card 1: Problem & Context
    c1 = add_card(slide3, Inches(0.8), Inches(1.4), w_card, h_card, C_WHITE, C_BORDER)
    tf1 = c1.text_frame
    tf1.word_wrap = True
    tf1.margin_left = tf1.margin_right = Inches(0.22)
    tf1.margin_top = Inches(0.2)
    p = tf1.paragraphs[0]
    p.text = "THE PROBLEM & CONTEXT"
    p.font.bold = True
    p.font.size = Pt(11)
    p.font.color.rgb = C_CRIMSON

    items1 = [
        ("Extreme Class Imbalance:", "Payment fraud represents ~0.17% of transactions (578:1 skew). Standard classifiers converge to trivial majority baselines."),
        ("Strict Production SLAs:", "Card authorization networks (Visa/Mastercard) require risk decisions in <20 ms to prevent gateway abandonment."),
        ("The Accuracy Paradox:", "A naive model predicting 100% legitimate achieves 99.83% accuracy while catching zero stolen funds. Accuracy is mathematically invalid.")
    ]
    for b_title, b_desc in items1:
        p = tf1.add_paragraph()
        p.space_before = Pt(8)
        r1 = p.add_run()
        r1.text = f"• {b_title} "
        r1.font.bold = True
        r1.font.size = Pt(10)
        r1.font.color.rgb = C_NAVY
        r2 = p.add_run()
        r2.text = b_desc
        r2.font.size = Pt(9.5)
        r2.font.color.rgb = C_BODY_TEXT

    # Card 2: FraudLab Solution
    c2 = add_card(slide3, Inches(0.8) + w_card + gap, Inches(1.4), w_card, h_card, C_WHITE, C_BORDER)
    tf2 = c2.text_frame
    tf2.word_wrap = True
    tf2.margin_left = tf2.margin_right = Inches(0.22)
    tf2.margin_top = Inches(0.2)
    p = tf2.paragraphs[0]
    p.text = "THE FRAUDLAB SOLUTION"
    p.font.bold = True
    p.font.size = Pt(11)
    p.font.color.rgb = C_BLUE

    items2 = [
        ("Full-Stack Architecture:", "Built a complete analytical workbench combining FastAPI Python backend with high-performance React/Vite dashboard."),
        ("Seven Implemented Models:", "Comprehensive coverage across Classical ML (LR, RF, XGBoost), Deep Learning (LSTM, Autoencoder), and Emerging AI (GCN, Prototypical Network)."),
        ("Audited Leakage Prevention:", "Enforced strict 5-point data leakage audit: SMOTE applied strictly to training data only; test sets remain 100% pristine.")
    ]
    for b_title, b_desc in items2:
        p = tf2.add_paragraph()
        p.space_before = Pt(8)
        r1 = p.add_run()
        r1.text = f"• {b_title} "
        r1.font.bold = True
        r1.font.size = Pt(10)
        r1.font.color.rgb = C_NAVY
        r2 = p.add_run()
        r2.text = b_desc
        r2.font.size = Pt(9.5)
        r2.font.color.rgb = C_BODY_TEXT

    # Card 3: Key Research Findings
    c3 = add_card(slide3, Inches(0.8) + (w_card + gap)*2, Inches(1.4), w_card, h_card, C_WHITE, C_BORDER)
    tf3 = c3.text_frame
    tf3.word_wrap = True
    tf3.margin_left = tf3.margin_right = Inches(0.22)
    tf3.margin_top = Inches(0.2)
    p = tf3.paragraphs[0]
    p.text = "KEY EMPIRICAL FINDINGS"
    p.font.bold = True
    p.font.size = Pt(11)
    p.font.color.rgb = C_EMERALD

    items3 = [
        ("PR-AUC as Primary Metric:", "PR-AUC evaluates continuous fraud score ranking without being deceived by large True Negative counts."),
        ("Reported Benchmark PR-AUC 1.000:", "All seven models achieved reported PR-AUC of 1.000, confirming effective separation of fraud score distributions."),
        ("RF & LSTM Tied as Top Performers:", "Random Forest and LSTM tied on primary metrics (Precision 1.0, Recall 1.0, F1 1.0, PR-AUC 1.0) on the evaluation benchmark."),
        ("Complementary Autoencoders:", "Unsupervised Autoencoders isolate zero-day anomalies without requiring historical fraud labels (16.8x error separation).")
    ]
    for b_title, b_desc in items3:
        p = tf3.add_paragraph()
        p.space_before = Pt(6)
        r1 = p.add_run()
        r1.text = f"• {b_title} "
        r1.font.bold = True
        r1.font.size = Pt(10)
        r1.font.color.rgb = C_NAVY
        r2 = p.add_run()
        r2.text = b_desc
        r2.font.size = Pt(9.5)
        r2.font.color.rgb = C_BODY_TEXT

    # Bottom summary callout
    bot = add_card(slide3, Inches(0.8), Inches(5.85), Inches(11.733), Inches(1.0), C_LIGHT_BLUE, C_BORDER)
    tf_bot = bot.text_frame
    tf_bot.word_wrap = True
    tf_bot.margin_left = tf_bot.margin_right = Inches(0.25)
    tf_bot.margin_top = Inches(0.15)
    p_b1 = tf_bot.paragraphs[0]
    p_b1.text = "RESEARCH CONTRIBUTION STATEMENT"
    p_b1.font.bold = True
    p_b1.font.size = Pt(10)
    p_b1.font.color.rgb = C_BLUE
    p_b2 = tf_bot.add_paragraph()
    p_b2.text = "FraudLab delivers the first unified, leak-free empirical comparison bridging Classical ML, Deep Learning, and Emerging AI in financial fraud detection. It proves that tree ensembles and deep sequence models excel in structured tabular ranking, while unsupervised manifold learning provides vital zero-day defense."
    p_b2.font.size = Pt(9.5)
    p_b2.font.color.rgb = C_BODY_TEXT

    # =========================================================================
    # SLIDE 4: 2. INTRODUCTION & BACKGROUND
    # =========================================================================
    slide4 = create_content_slide("SECTION 2", "2. Introduction: The Financial Fraud Challenge & AI Evolution", "Understanding payment dynamics, the Accuracy Paradox, and the technological progression of fraud detection", 4)

    # Left Column: Payment Dynamics & Accuracy Paradox
    left_c = add_card(slide4, Inches(0.8), Inches(1.4), Inches(5.6), Inches(5.45), C_WHITE, C_BORDER)
    tf_lc = left_c.text_frame
    tf_lc.word_wrap = True
    tf_lc.margin_left = tf_lc.margin_right = Inches(0.25)
    tf_lc.margin_top = Inches(0.2)
    p = tf_lc.paragraphs[0]
    p.text = "PAYMENT DYNAMICS & THE ACCURACY PARADOX"
    p.font.bold = True
    p.font.size = Pt(11)
    p.font.color.rgb = C_CRIMSON

    intro_points = [
        ("The Surge in Digital Payments:", "Global non-cash transactions exceed 1.4 trillion operations annually. Card-not-present (CNP) transactions enable sophisticated, automated, cross-border fraud bots."),
        ("Strict Latency Constraints (<20 ms):", "Financial payment switches (ISO 8583 standards) impose rigid authorization response limits. Models requiring >50 ms cause queue bottlenecks and transaction abandonment."),
        ("Severe Imbalance & The Accuracy Paradox:", "In credit card streams, fraud represents only ~0.17% (1 fraud per 578 legitimate charges). Minimizing standard 0-1 loss causes algorithms to predict 'all legitimate', achieving 99.83% accuracy while capturing zero fraud."),
        ("Metric Distortion (ROC-AUC Failure):", "Because True Negatives (TN) overwhelmingly dominate (284,315 samples), False Positive Rate (FPR = FP / (FP + TN)) remains artificially near zero. Even hundreds of false positives result in deceptively high ROC-AUC (>0.98)."),
        ("The Mathematical Need for PR-AUC:", "Precision-Recall AUC evaluates Precision directly against Recall without factoring in TN, providing the mathematically rigorous metric for extreme financial class imbalance.")
    ]
    for b_title, b_desc in intro_points:
        p = tf_lc.add_paragraph()
        p.space_before = Pt(8)
        r1 = p.add_run()
        r1.text = f"• {b_title} "
        r1.font.bold = True
        r1.font.size = Pt(10)
        r1.font.color.rgb = C_NAVY
        r2 = p.add_run()
        r2.text = b_desc
        r2.font.size = Pt(9)
        r2.font.color.rgb = C_BODY_TEXT

    # Right Column: Evolution Visual & Details
    right_c = add_card(slide4, Inches(6.65), Inches(1.4), Inches(5.88), Inches(5.45), C_WHITE, C_BORDER)
    tf_rc = right_c.text_frame
    tf_rc.word_wrap = True
    tf_rc.margin_left = tf_rc.margin_right = Inches(0.2)
    tf_rc.margin_top = Inches(0.16)
    p = tf_rc.paragraphs[0]
    p.text = "EVOLUTION OF FRAUD DETECTION PARADIGMS"
    p.font.bold = True
    p.font.size = Pt(11)
    p.font.color.rgb = C_BLUE

    if os.path.exists("report_figures/fig_2_1_evolution.png"):
        slide4.shapes.add_picture("report_figures/fig_2_1_evolution.png", Inches(6.8), Inches(1.75), Inches(5.58), Inches(2.7))

    tb_ev = slide4.shapes.add_textbox(Inches(6.8), Inches(4.55), Inches(5.58), Inches(2.1))
    tf_ev = tb_ev.text_frame
    tf_ev.word_wrap = True
    tf_ev.margin_left = tf_ev.margin_top = tf_ev.margin_right = tf_ev.margin_bottom = 0
    pe1 = tf_ev.paragraphs[0]
    pe1.text = "Technological Shift in Perspective:"
    pe1.font.bold = True
    pe1.font.size = Pt(9.5)
    pe1.font.color.rgb = C_NAVY
    pe2 = tf_ev.add_paragraph()
    pe2.text = "• Rule Filters (1990s): Fast but rigid; 0% zero-day interception.\n• Classical ML (2000s): Supervised hyperplanes; rapid (<0.1 ms) linear separation.\n• Deep Networks (2010s): Non-linear tabular manifolds and sequential recurrence.\n• Emerging AI (Present): Relational GNNs & Prototypical Few-Shot Meta-Learning.\n• Seminar Goal: Test if deep models actually beat tree ensembles on tabular data."
    pe2.font.size = Pt(8.5)
    pe2.font.color.rgb = C_BODY_TEXT

    # =========================================================================
    # SLIDE 5: 3. LITERATURE SURVEY & EXISTING SYSTEM REFERENCES
    # =========================================================================
    slide5 = create_content_slide("SECTION 3", "3. Literature Survey: Analysis of Prior Art & Existing Systems", "Review of 10 key research papers across Classical ML, Deep Learning, and Surveys; critical analysis of existing systems", 5)

    left_c = add_card(slide5, Inches(0.8), Inches(1.4), Inches(7.2), Inches(5.45), C_WHITE, C_BORDER)
    tf_lc = left_c.text_frame
    tf_lc.word_wrap = True
    tf_lc.margin_left = tf_lc.margin_right = Inches(0.22)
    tf_lc.margin_top = Inches(0.18)
    p = tf_lc.paragraphs[0]
    p.text = "SYSTEMATIC LITERATURE CORPUS (10 PAPERS REVIEWED)"
    p.font.bold = True
    p.font.size = Pt(10.5)
    p.font.color.rgb = C_BLUE

    corpus = [
        ("CLASSICAL MACHINE LEARNING STUDIES (4 PAPERS)", C_VIBRANT_BLUE),
        ("Airlangga (2024):", "Demonstrated Random Forest outperformed Logistic Regression on 5.5L transactions under extreme class imbalance."),
        ("Btoush et al. (2026):", "Proved that resampling strategy selection (SMOTE vs RUS) impacts fraud detection efficacy as significantly as model choice."),
        ("Wijaya et al. (2024):", "Compared 6+ data balancing methods (SMOTE, ADASYN, RUS), showing non-linear tree ensembles benefit most from interpolation."),
        ("Ileberi, Sun & Wang (2022):", "Demonstrated that Genetic Algorithm (GA) feature selection optimizes tabular classifier performance across imbalanced datasets."),
        ("DEEP LEARNING STUDIES (4 PAPERS)", C_PURPLE),
        ("Prabha & Priscilla (2024):", "Formulated a hybrid LSTM-Autoencoder + XGBoost architecture with adaptive thresholding for sequential fraud detection."),
        ("Mienye & Sun (2023):", "Combined LSTM and GRU sequence networks with data resampling, achieving near-perfect recall on credit card benchmarks."),
        ("Alarfaj et al. (2022):", "Evaluated CNN vs classical ML; proved CNNs achieve high recall but require extensive architectural hyperparameter tuning."),
        ("Fanai & Abbasimehr (2023):", "Used Deep Autoencoders as non-linear representation extractors, passing latent bottleneck vectors to downstream classifiers."),
        ("REVIEW & SURVEY PAPERS (2 PAPERS)", C_AMBER),
        ("Dastidar, Caelen & Granitzer (2024 - IEEE Survey):", "Identified scarcity of labelled fraud data as the foremost operational bottleneck in production financial AI."),
        ("Mienye & Jere (2024 - IEEE Survey):", "Comprehensive DL review proving deep models improve F1 on complex datasets but impose substantial training and inference costs.")
    ]
    for item in corpus:
        if len(item) == 2 and isinstance(item[1], RGBColor):
            p = tf_lc.add_paragraph()
            p.space_before = Pt(6)
            r = p.add_run()
            r.text = item[0]
            r.font.bold = True
            r.font.size = Pt(9.5)
            r.font.color.rgb = item[1]
        else:
            p = tf_lc.add_paragraph()
            p.space_before = Pt(2)
            r1 = p.add_run()
            r1.text = f"• {item[0]} "
            r1.font.bold = True
            r1.font.size = Pt(9)
            r1.font.color.rgb = C_NAVY
            r2 = p.add_run()
            r2.text = item[1]
            r2.font.size = Pt(8.5)
            r2.font.color.rgb = C_BODY_TEXT

    right_c = add_card(slide5, Inches(8.2), Inches(1.4), Inches(4.333), Inches(5.45), C_WHITE, C_BORDER)
    tf_rc = right_c.text_frame
    tf_rc.word_wrap = True
    tf_rc.margin_left = tf_rc.margin_right = Inches(0.22)
    tf_rc.margin_top = Inches(0.18)
    p = tf_rc.paragraphs[0]
    p.text = "EXISTING SYSTEM SHORTCOMINGS"
    p.font.bold = True
    p.font.size = Pt(10.5)
    p.font.color.rgb = C_CRIMSON

    limits = [
        ("Traditional Banking Infrastructure:", "Relies heavily on static boolean rules and isolated black-box scoring engines. Manual rule modification requires weeks of compliance review, leaving banks exposed to zero-day attack waves."),
        ("Academic Research Prototypes:", "Evaluations are typically conducted in isolated Jupyter notebooks restricted to a single paradigm (classical ML vs ML, or DL vs DL). Models are rarely benchmarked on identical test sets."),
        ("Pervasive Data Leakage:", "Numerous published papers apply SMOTE or standard scalers over the entire dataset prior to splitting, introducing severe data contamination that generates artificially optimistic results."),
        ("FraudLab Advancement:", "FraudLab resolves these shortcomings by providing a full-stack, leak-free, interactive evaluation environment that executes all 7 models across 3 AI paradigms on an identical, strictly isolated test set.")
    ]
    for b_title, b_desc in limits:
        p = tf_rc.add_paragraph()
        p.space_before = Pt(8)
        r1 = p.add_run()
        r1.text = f"• {b_title}\n"
        r1.font.bold = True
        r1.font.size = Pt(9.5)
        r1.font.color.rgb = C_NAVY
        r2 = p.add_run()
        r2.text = f"  {b_desc}"
        r2.font.size = Pt(9)
        r2.font.color.rgb = C_BODY_TEXT

    # =========================================================================
    # SLIDE 6: 4. COMPARATIVE STUDY OF TECHNICAL PAPERS
    # =========================================================================
    slide6 = create_content_slide("SECTION 4", "4. Comparative Study: Synthesis of Landmark Technical Papers", "Side-by-side comparison of methodologies, dataset approaches, and identification of the central research gap", 6)

    table_shape = slide6.shapes.add_table(6, 5, Inches(0.8), Inches(1.4), Inches(11.733), Inches(4.3))
    table = table_shape.table
    table.columns[0].width = Inches(2.2)
    table.columns[1].width = Inches(2.1)
    table.columns[2].width = Inches(1.8)
    table.columns[3].width = Inches(2.8)
    table.columns[4].width = Inches(2.833)

    headers = ["Author & Citation", "Models Evaluated", "Resampling Strategy", "Key Strengths & Findings", "Identified Research Limitations"]
    for j, h in enumerate(headers):
        cell = table.cell(0, j)
        cell.fill.solid()
        cell.fill.fore_color.rgb = C_SLATE
        p = cell.text_frame.paragraphs[0]
        p.text = h
        p.font.name = FONT_BODY
        p.font.bold = True
        p.font.size = Pt(10)
        p.font.color.rgb = C_WHITE
        p.alignment = PP_ALIGN.CENTER

    row_data = [
        ("Airlangga (2024)\nJ. Comp. Networks", "Logistic Regression,\nRandom Forest, DT", "SMOTE Oversampling", "Demonstrated tree ensembles outperform linear models on severe 5.5L imbalance.", "Confined to classical ML; no deep learning, relational, or adaptive models."),
        ("Btoush et al. (2026)\nApplied Sciences", "Random Forest, SVM,\nNaive Bayes", "SMOTE, RUS, NearMiss,\nENN Resampling", "Proved that resampling strategy dictates detection efficacy as much as model selection.", "Focuses exclusively on classical ML; high risk of leakage if splits unanchored."),
        ("Prabha & Priscilla (2024)\nScientific Temper", "LSTM-Autoencoder\n+ XGBoost Hybrid", "Adaptive Threshold\nClassification", "Hybrid architecture combined sequential latent embeddings with boosted tree classification.", "High engineering complexity; no relational graph or few-shot meta-learning exploration."),
        ("Cherif et al. (2024)\nJ. Financial Crime", "Encoder-Decoder\nGraph Neural Network", "Graph Convolutional\nMessage Passing", "Modeled topological relationships across financial entities rather than isolated records.", "High graph computation overhead; requires connected transaction graphs."),
        ("Zheng et al. (2025)\nIJCAI Proceedings", "Federated Meta-Learning\n(Prototypical / MAML)", "Collaborative Meta-Tasks\nAcross Banks", "Addressed both limited fraud samples and inter-bank privacy via few-shot meta-learning.", "Substantial distributed communication overhead; complex edge orchestration.")
    ]

    for i, row in enumerate(row_data):
        for j, val in enumerate(row):
            cell = table.cell(i+1, j)
            cell.fill.solid()
            cell.fill.fore_color.rgb = C_WHITE if i % 2 == 0 else C_OFFWHITE
            p = cell.text_frame.paragraphs[0]
            p.text = val
            p.font.name = FONT_BODY
            p.font.size = Pt(8.5)
            p.font.color.rgb = C_BODY_TEXT
            if j == 0:
                p.font.bold = True
                p.font.color.rgb = C_NAVY

    gap_box = add_card(slide6, Inches(0.8), Inches(5.85), Inches(11.733), Inches(1.05), C_LIGHT_BLUE, C_BORDER)
    tf_gap = gap_box.text_frame
    tf_gap.word_wrap = True
    tf_gap.margin_left = tf_gap.margin_right = Inches(0.25)
    tf_gap.margin_top = Inches(0.12)
    pg1 = tf_gap.paragraphs[0]
    pg1.text = "THE CENTRAL RESEARCH GAP ADDRESSED BY FRAUDLAB"
    pg1.font.bold = True
    pg1.font.size = Pt(10.5)
    pg1.font.color.rgb = C_BLUE
    pg2 = tf_gap.add_paragraph()
    pg2.text = "Most existing studies evaluate models strictly within ONE isolated category (classical ML against classical ML, or deep learning against deep learning). No prior academic work brings together Classical ML, Deep Learning, and Emerging AI (GNN and Meta-Learning) into a single, leak-free, interactive empirical framework that benchmarks all seven approaches side-by-side under identical, audited data splits."
    pg2.font.size = Pt(9.5)
    pg2.font.color.rgb = C_BODY_TEXT

    # =========================================================================
    # SLIDE 7: 5. ANALYSIS & MATHEMATICAL FRAMEWORK
    # =========================================================================
    slide7 = create_content_slide("SECTION 5", "5. Analysis & Mathematical Framework: Metrics, Imbalance & Leakage", "Mathematical justifications for PR-AUC over ROC-AUC, SMOTE oversampling mechanics, and the 5-point audit", 7)

    w_card = Inches(3.75)
    gap = Inches(0.24)
    h_card = Inches(5.45)

    # Card 1: PR-AUC vs ROC-AUC
    c1 = add_card(slide7, Inches(0.8), Inches(1.4), w_card, h_card, C_WHITE, C_BORDER)
    tf1 = c1.text_frame
    tf1.word_wrap = True
    tf1.margin_left = tf1.margin_right = Inches(0.22)
    tf1.margin_top = Inches(0.2)
    p = tf1.paragraphs[0]
    p.text = "METRIC JUSTIFICATION: PR-AUC"
    p.font.bold = True
    p.font.size = Pt(11)
    p.font.color.rgb = C_BLUE

    items_m = [
        ("Mathematical Formulation:", "PR-AUC = ∫ P(R) dR, evaluating Precision = TP / (TP + FP) directly against Recall = TP / (TP + FN) across all classification thresholds."),
        ("Why ROC-AUC Fails under Imbalance:", "FPR = FP / (FP + TN). When TN = 284,315, even 200 false alarms result in FPR ≈ 0.0007. ROC-AUC is artificially inflated to >0.98, hiding hundreds of false positives."),
        ("PR-AUC Eliminates True Negatives:", "PR-AUC focuses exclusively on the positive minority class (fraud). A low precision immediately collapses the PR curve, providing a true measure of operational utility."),
        ("Continuous Ranking Power:", "PR-AUC evaluates the overall quality of fraud score rankings across the full spectrum [0.0, 1.0], whereas F1 depends on an arbitrarily selected decision threshold.")
    ]
    for b_title, b_desc in items_m:
        p = tf1.add_paragraph()
        p.space_before = Pt(8)
        r1 = p.add_run()
        r1.text = f"• {b_title}\n"
        r1.font.bold = True
        r1.font.size = Pt(9.5)
        r1.font.color.rgb = C_NAVY
        r2 = p.add_run()
        r2.text = f"  {b_desc}"
        r2.font.size = Pt(9)
        r2.font.color.rgb = C_BODY_TEXT

    # Card 2: SMOTE Oversampling
    c2 = add_card(slide7, Inches(0.8) + w_card + gap, Inches(1.4), w_card, h_card, C_WHITE, C_BORDER)
    tf2 = c2.text_frame
    tf2.word_wrap = True
    tf2.margin_left = tf2.margin_right = Inches(0.22)
    tf2.margin_top = Inches(0.2)
    p = tf2.paragraphs[0]
    p.text = "SMOTE RESAMPLING MECHANICS"
    p.font.bold = True
    p.font.size = Pt(11)
    p.font.color.rgb = C_EMERALD

    items_s = [
        ("Interpolation Formula:", "x_new = x_i + λ · (x_zi - x_i), where λ ~ U(0,1) and x_zi is randomly chosen from the k-nearest minority neighbors of x_i in feature space."),
        ("Continuous Line Segments:", "Unlike random oversampling (which duplicates points and causes tree overfitting), SMOTE synthesizes new plausible convex combinations along minority manifold lines."),
        ("CRITICAL LEAKAGE CONSTRAINT:", "SMOTE must be applied strictly to training data (X_train, y_train) ONLY. Applying SMOTE before partitioning synthesizes test points from train data, causing catastrophic leakage."),
        ("Preserved Test Reality:", "Validation and test sets must remain 100% natural and unmanipulated to accurately reflect the real-world 0.17% fraud prevalence faced by production gateways.")
    ]
    for b_title, b_desc in items_s:
        p = tf2.add_paragraph()
        p.space_before = Pt(8)
        r1 = p.add_run()
        r1.text = f"• {b_title}\n"
        r1.font.bold = True
        r1.font.size = Pt(9.5)
        r1.font.color.rgb = C_NAVY
        r2 = p.add_run()
        r2.text = f"  {b_desc}"
        r2.font.size = Pt(9)
        r2.font.color.rgb = C_BODY_TEXT

    # Card 3: 5-Point Leakage Audit
    c3 = add_card(slide7, Inches(0.8) + (w_card + gap)*2, Inches(1.4), w_card, h_card, C_WHITE, C_BORDER)
    tf3 = c3.text_frame
    tf3.word_wrap = True
    tf3.margin_left = tf3.margin_right = Inches(0.22)
    tf3.margin_top = Inches(0.2)
    p = tf3.paragraphs[0]
    p.text = "5-POINT DATA LEAKAGE AUDIT"
    p.font.bold = True
    p.font.size = Pt(11)
    p.font.color.rgb = C_PURPLE

    rules = [
        ("Rule 1: Split Before Resampling", "Data is partitioned into Train (70%), Validation (10%), and Test (20%) strictly prior to any resampling or scaling."),
        ("Rule 2: Zero Test Contamination", "Test partition contains exactly natural fraud cases (0.2%) with zero synthetic samples introduced."),
        ("Rule 3: Scaler Fitted on Train Only", "RobustScaler statistics (median, IQR) are computed solely on X_train and applied forward to Val and Test."),
        ("Rule 4: Deterministic Reproducibility", "All stochastic splits, k-NN interpolations, and model initializations are anchored to random_seed = 42."),
        ("Rule 5: Validation-Only Threshold Tuning", "Optimal classification thresholds (τ) are calibrated strictly on the validation set, preserving test isolation.")
    ]
    for r_title, r_desc in rules:
        p = tf3.add_paragraph()
        p.space_before = Pt(6)
        r1 = p.add_run()
        r1.text = f"✓ {r_title}\n"
        r1.font.bold = True
        r1.font.size = Pt(9.5)
        r1.font.color.rgb = C_NAVY
        r2 = p.add_run()
        r2.text = f"   {r_desc}"
        r2.font.size = Pt(8.8)
        r2.font.color.rgb = C_BODY_TEXT

    # =========================================================================
    # SLIDE 8: 6. DESIGN DETAILS STUDIED (Architecture & Pipeline)
    # =========================================================================
    slide8 = create_content_slide("SECTION 6", "6. Design Details: FraudLab System Architecture & Workflow", "Comprehensive end-to-end architecture bridging analytical Python engines with reactive web dashboards", 8)

    flow_c = add_card(slide8, Inches(0.8), Inches(1.4), Inches(5.3), Inches(5.45), C_WHITE, C_BORDER)
    tf_fl = flow_c.text_frame
    tf_fl.word_wrap = True
    tf_fl.margin_left = tf_fl.margin_right = Inches(0.22)
    tf_fl.margin_top = Inches(0.18)
    p = tf_fl.paragraphs[0]
    p.text = "FRAUDLAB 8-STAGE EXPERIMENT PIPELINE"
    p.font.bold = True
    p.font.size = Pt(10.5)
    p.font.color.rgb = C_BLUE

    stages_fl = [
        ("1. Benchmark Ingestion", "European Credit Card Corpus (284,807 transactions, 30 features)."),
        ("2. Data Sanitization", "Zero missing values verified; 18 sample duplicates audited."),
        ("3. Stratified Partitioning", "Strict 70% Train, 10% Validation, 20% Test holdout split."),
        ("4. RobustScaler Fit", "Median & IQR statistics fitted solely on X_train partition."),
        ("5. Training-Only SMOTE", "Synthesizes minority instances in training partition only."),
        ("6. Seven Model Training", "Parallel training across Classical ML, DL, and Emerging AI."),
        ("7. Evaluation & Audit", "PR-AUC, ROC-AUC, F1, and automated 5-point leakage check."),
        ("8. Dashboard & API", "Real-time reactive visual dashboard and inference scoring.")
    ]
    for s_title, s_desc in stages_fl:
        p = tf_fl.add_paragraph()
        p.space_before = Pt(4)
        r1 = p.add_run()
        r1.text = f"• {s_title}: "
        r1.font.bold = True
        r1.font.size = Pt(9.5)
        r1.font.color.rgb = C_NAVY
        r2 = p.add_run()
        r2.text = s_desc
        r2.font.size = Pt(9)
        r2.font.color.rgb = C_BODY_TEXT

    p_note = tf_fl.add_paragraph()
    p_note.space_before = Pt(8)
    r_n = p_note.add_run()
    r_n.text = "Strict Architectural Separation: Frontend (React/Vite) communicates via asynchronous REST endpoints with backend services (FastAPI/Uvicorn)."
    r_n.font.size = Pt(8.5)
    r_n.font.color.rgb = C_MUTED

    arch_c = add_card(slide8, Inches(6.3), Inches(1.4), Inches(6.233), Inches(5.45), C_WHITE, C_BORDER)
    tf_ar = arch_c.text_frame
    tf_ar.word_wrap = True
    tf_ar.margin_left = tf_ar.margin_right = Inches(0.2)
    tf_ar.margin_top = Inches(0.18)
    p = tf_ar.paragraphs[0]
    p.text = "FULL-STACK PLATFORM ARCHITECTURE"
    p.font.bold = True
    p.font.size = Pt(10.5)
    p.font.color.rgb = C_NAVY

    if os.path.exists("report_figures/fig_4_1_architecture.png"):
        slide8.shapes.add_picture("report_figures/fig_4_1_architecture.png", Inches(6.45), Inches(1.85), Inches(5.9), Inches(3.4))

    tb_cap = slide8.shapes.add_textbox(Inches(6.45), Inches(5.35), Inches(5.9), Inches(1.4))
    tf_cap = tb_cap.text_frame
    tf_cap.word_wrap = True
    tf_cap.margin_left = tf_cap.margin_top = tf_cap.margin_right = tf_cap.margin_bottom = 0
    p_c1 = tf_cap.paragraphs[0]
    p_c1.text = "Architecture Components:"
    p_c1.font.bold = True
    p_c1.font.size = Pt(9.5)
    p_c1.font.color.rgb = C_BLUE
    p_c2 = tf_cap.add_paragraph()
    p_c2.text = "• Client Tier: React 18, Vite, TypeScript, Tailwind CSS, Recharts visual analytics.\n• API Tier: FastAPI with routers for Models, Dataset, Experiments, Comparison, Inference.\n• Storage Tier: Saved weights (.weights.h5, .pt, joblib) and SQLite experiment database."
    p_c2.font.size = Pt(8.5)
    p_c2.font.color.rgb = C_BODY_TEXT

    # =========================================================================
    # SLIDE 9: 7. METHODOLOGIES USED IN THE STUDY
    # =========================================================================
    slide9 = create_content_slide("SECTION 7", "7. Methodologies: Seven Models Across Three AI Paradigms", "Detailed breakdown of algorithms, mathematical intuitions, and specialized financial fraud implementations", 9)

    w_card = Inches(3.75)
    gap = Inches(0.24)
    h_card = Inches(5.45)

    # Paradigm 1: Classical Machine Learning
    c1 = add_card(slide9, Inches(0.8), Inches(1.4), w_card, h_card, C_WHITE, C_BORDER)
    tf1 = c1.text_frame
    tf1.word_wrap = True
    tf1.margin_left = tf1.margin_right = Inches(0.2)
    tf1.margin_top = Inches(0.18)
    p = tf1.paragraphs[0]
    p.text = "CLASSICAL MACHINE LEARNING"
    p.font.bold = True
    p.font.size = Pt(10.5)
    p.font.color.rgb = C_BLUE

    p_sub = tf1.add_paragraph()
    p_sub.text = "Fast, Interpretable, Tabular-Optimized"
    p_sub.font.size = Pt(8.5)
    p_sub.font.color.rgb = C_MUTED

    models_c = [
        ("Logistic Regression:", "Cost-sensitive generalized linear model with balanced class weights (w_j = N / (2 * N_j)). Sub-millisecond latency (<0.05 ms); ideal as an in-flight gateway filter."),
        ("Random Forest:", "Bagged ensemble of 100 de-correlated decision trees with balanced sub-sampling. Reduces variance across tabular coordinates; robust against single-feature outliers."),
        ("XGBoost:", "Iterative gradient boosting utilizing 2nd-order Taylor expansions of the loss function. Performs recursive binary axis-aligned splits on continuous PCA coordinates.")
    ]
    for m_title, m_desc in models_c:
        p = tf1.add_paragraph()
        p.space_before = Pt(8)
        r1 = p.add_run()
        r1.text = f"• {m_title}\n"
        r1.font.bold = True
        r1.font.size = Pt(9.5)
        r1.font.color.rgb = C_NAVY
        r2 = p.add_run()
        r2.text = f"  {m_desc}"
        r2.font.size = Pt(8.8)
        r2.font.color.rgb = C_BODY_TEXT

    # Paradigm 2: Deep Learning
    c2 = add_card(slide9, Inches(0.8) + w_card + gap, Inches(1.4), w_card, h_card, C_WHITE, C_BORDER)
    tf2 = c2.text_frame
    tf2.word_wrap = True
    tf2.margin_left = tf2.margin_right = Inches(0.2)
    tf2.margin_top = Inches(0.18)
    p = tf2.paragraphs[0]
    p.text = "DEEP LEARNING ARCHITECTURES"
    p.font.bold = True
    p.font.size = Pt(10.5)
    p.font.color.rgb = C_PURPLE

    p_sub = tf2.add_paragraph()
    p_sub.text = "Representation & Manifold Learning"
    p_sub.font.size = Pt(8.5)
    p_sub.font.color.rgb = C_MUTED

    models_d = [
        ("Sequential LSTM Network:", "2-layer gated recurrent network with input, forget, and output gating. Windows consecutive time-sorted transactions into sequential sequences to capture suspicious velocity bursts over time."),
        ("Deep Unsupervised Autoencoder:", "Deep bottleneck compression architecture: 30 → 16 → 8 → 16 → 30 neurons. Trained exclusively on legitimate transactions (y=0) to learn normal spending manifolds."),
        ("Reconstruction Error Anomaly:", "Fraudulent vectors cannot be faithfully reconstructed by the bottleneck decoder, generating massive Mean Squared Error (MSE) residuals (16.8x separation) that trigger anomaly alerts.")
    ]
    for m_title, m_desc in models_d:
        p = tf2.add_paragraph()
        p.space_before = Pt(8)
        r1 = p.add_run()
        r1.text = f"• {m_title}\n"
        r1.font.bold = True
        r1.font.size = Pt(9.5)
        r1.font.color.rgb = C_NAVY
        r2 = p.add_run()
        r2.text = f"  {m_desc}"
        r2.font.size = Pt(8.8)
        r2.font.color.rgb = C_BODY_TEXT

    # Paradigm 3: Emerging AI
    c3 = add_card(slide9, Inches(0.8) + (w_card + gap)*2, Inches(1.4), w_card, h_card, C_WHITE, C_BORDER)
    tf3 = c3.text_frame
    tf3.word_wrap = True
    tf3.margin_left = tf3.margin_right = Inches(0.2)
    tf3.margin_top = Inches(0.18)
    p = tf3.paragraphs[0]
    p.text = "EMERGING & ADAPTIVE AI"
    p.font.bold = True
    p.font.size = Pt(10.5)
    p.font.color.rgb = C_EMERALD

    p_sub = tf3.add_paragraph()
    p_sub.text = "Relational Topology & Metric Meta-Learning"
    p_sub.font.size = Pt(8.5)
    p_sub.font.color.rgb = C_MUTED

    models_e = [
        ("Graph Neural Network (GCN):", "2-layer GCN with degree-normalized adjacency aggregation: H^(l+1) = ReLU(BatchNorm(D^(-1/2) A D^(-1/2) H^(l) W^(l)))."),
        ("k-NN Cosine Similarity Graph:", "Graph topology is constructed from unsupervised k-NN cosine feature similarity between transaction vectors (not literal cardholder accounts). Training uses anchors; test graph uses test-batch features."),
        ("Prototypical Network (Meta-Learning):", "Few-shot metric meta-learning projecting transactions into an isotropic embedding space: c_k = (1/|S_k|) ∑ f_θ(x). Calculates Euclidean distance to class centroids. Rapid adaptation with K=5 support examples (explicitly not MAML).")
    ]
    for m_title, m_desc in models_e:
        p = tf3.add_paragraph()
        p.space_before = Pt(8)
        r1 = p.add_run()
        r1.text = f"• {m_title}\n"
        r1.font.bold = True
        r1.font.size = Pt(9.5)
        r1.font.color.rgb = C_NAVY
        r2 = p.add_run()
        r2.text = f"  {m_desc}"
        r2.font.size = Pt(8.8)
        r2.font.color.rgb = C_BODY_TEXT

    # =========================================================================
    # SLIDE 10: 8. PROPOSED SOLUTION (Workbench Implementation: Overview, Dataset, Models)
    # =========================================================================
    slide10 = create_content_slide("SECTION 8.1", "8. Proposed Solution: The FraudLab Interactive Platform", "Genuine screenshots from the live React/FastAPI implementation: Overview, Dataset Explorer, and Model Laboratory", 10)

    w_box = Inches(3.75)
    gap = Inches(0.24)

    # Box 1: Overview
    c1 = add_card(slide10, Inches(0.8), Inches(1.4), w_box, Inches(5.45), C_WHITE, C_BORDER)
    tb_t1 = slide10.shapes.add_textbox(Inches(0.95), Inches(1.45), Inches(3.45), Inches(0.3))
    tf_t1 = tb_t1.text_frame
    tf_t1.margin_left = tf_t1.margin_top = tf_t1.margin_right = tf_t1.margin_bottom = 0
    pt1 = tf_t1.paragraphs[0]
    pt1.text = "1. OVERVIEW DASHBOARD"
    pt1.font.bold = True
    pt1.font.size = Pt(10.5)
    pt1.font.color.rgb = C_BLUE

    if os.path.exists("app_screenshot_overview.png"):
        slide10.shapes.add_picture("app_screenshot_overview.png", Inches(0.95), Inches(1.78), Inches(3.45), Inches(2.15))

    tb_d1 = slide10.shapes.add_textbox(Inches(0.95), Inches(4.05), Inches(3.45), Inches(2.7))
    tf_d1 = tb_d1.text_frame
    tf_d1.word_wrap = True
    tf_d1.margin_left = tf_d1.margin_top = tf_d1.margin_right = tf_d1.margin_bottom = 0
    pd1 = tf_d1.paragraphs[0]
    pd1.text = "Key Functionalities:"
    pd1.font.bold = True
    pd1.font.size = Pt(9.5)
    pd1.font.color.rgb = C_NAVY
    items_d1 = [
        "Executive KPI metrics (Total transactions, fraud counts, active models).",
        "Interactive Class Imbalance Donut Chart visualizing the 578:1 ratio.",
        "Model Paradigm Coverage breakdown across ML, DL, and Emerging AI.",
        "Visual proof of the Accuracy Paradox (99.83% naive accuracy baseline)."
    ]
    for it in items_d1:
        p = tf_d1.add_paragraph()
        p.space_before = Pt(3)
        p.text = f"• {it}"
        p.font.size = Pt(8.5)
        p.font.color.rgb = C_BODY_TEXT

    # Box 2: Dataset Explorer
    c2 = add_card(slide10, Inches(0.8) + w_box + gap, Inches(1.4), w_box, Inches(5.45), C_WHITE, C_BORDER)
    tb_t2 = slide10.shapes.add_textbox(Inches(0.95) + w_box + gap, Inches(1.45), Inches(3.45), Inches(0.3))
    tf_t2 = tb_t2.text_frame
    tf_t2.margin_left = tf_t2.margin_top = tf_t2.margin_right = tf_t2.margin_bottom = 0
    pt2 = tf_t2.paragraphs[0]
    pt2.text = "2. DATASET EXPLORER"
    pt2.font.bold = True
    pt2.font.size = Pt(10.5)
    pt2.font.color.rgb = C_EMERALD

    if os.path.exists("app_screenshot_dataset.png"):
        slide10.shapes.add_picture("app_screenshot_dataset.png", Inches(0.95) + w_box + gap, Inches(1.78), Inches(3.45), Inches(2.15))

    tb_d2 = slide10.shapes.add_textbox(Inches(0.95) + w_box + gap, Inches(4.05), Inches(3.45), Inches(2.7))
    tf_d2 = tb_d2.text_frame
    tf_d2.word_wrap = True
    tf_d2.margin_left = tf_d2.margin_top = tf_d2.margin_right = tf_d2.margin_bottom = 0
    pd2 = tf_d2.paragraphs[0]
    pd2.text = "Key Functionalities:"
    pd2.font.bold = True
    pd2.font.size = Pt(9.5)
    pd2.font.color.rgb = C_NAVY
    items_d2 = [
        "Data hygiene inspection: 0 missing values verified across 31 columns.",
        "Audit of 18 duplicate transactions (identifying retry authorization probes).",
        "Interactive Transaction Inspector with 'Fraud Only' filtering.",
        "PCA feature distribution curves (V1–V28, Time, Amount)."
    ]
    for it in items_d2:
        p = tf_d2.add_paragraph()
        p.space_before = Pt(3)
        p.text = f"• {it}"
        p.font.size = Pt(8.5)
        p.font.color.rgb = C_BODY_TEXT

    # Box 3: Model Laboratory
    c3 = add_card(slide10, Inches(0.8) + (w_box + gap)*2, Inches(1.4), w_box, Inches(5.45), C_WHITE, C_BORDER)
    tb_t3 = slide10.shapes.add_textbox(Inches(0.95) + (w_box + gap)*2, Inches(1.45), Inches(3.45), Inches(0.3))
    tf_t3 = tb_t3.text_frame
    tf_t3.margin_left = tf_t3.margin_top = tf_t3.margin_right = tf_t3.margin_bottom = 0
    pt3 = tf_t3.paragraphs[0]
    pt3.text = "3. MODEL LABORATORY"
    pt3.font.bold = True
    pt3.font.size = Pt(10.5)
    pt3.font.color.rgb = C_PURPLE

    if os.path.exists("app_screenshot_models.png"):
        slide10.shapes.add_picture("app_screenshot_models.png", Inches(0.95) + (w_box + gap)*2, Inches(1.78), Inches(3.45), Inches(2.15))

    tb_d3 = slide10.shapes.add_textbox(Inches(0.95) + (w_box + gap)*2, Inches(4.05), Inches(3.45), Inches(2.7))
    tf_d3 = tb_d3.text_frame
    tf_d3.word_wrap = True
    tf_d3.margin_left = tf_d3.margin_top = tf_d3.margin_right = tf_d3.margin_bottom = 0
    pd3 = tf_d3.paragraphs[0]
    pd3.text = "Key Functionalities:"
    pd3.font.bold = True
    pd3.font.size = Pt(9.5)
    pd3.font.color.rgb = C_NAVY
    items_d3 = [
        "Detailed architectural catalog of all seven implemented models.",
        "Hyperparameter inspection (C, max_depth, hidden_dim, k_shot).",
        "Direct model training trigger and serialization management.",
        "Model parameter count, framework tag (PyTorch/Keras/Sklearn), and status."
    ]
    for it in items_d3:
        p = tf_d3.add_paragraph()
        p.space_before = Pt(3)
        p.text = f"• {it}"
        p.font.size = Pt(8.5)
        p.font.color.rgb = C_BODY_TEXT

    # =========================================================================
    # SLIDE 11: 8. PROPOSED SOLUTION (Workbench: Experiments, Comparison, Detection)
    # =========================================================================
    slide11 = create_content_slide("SECTION 8.2", "8. Proposed Solution (Contd.): Experimentation & Real-Time Scoring", "Genuine screenshots from live implementation: Experiment Runner, Comparative Analysis, and Live Fraud Detection", 11)

    # Box 1: Experiment Runner
    c1 = add_card(slide11, Inches(0.8), Inches(1.4), w_box, Inches(5.45), C_WHITE, C_BORDER)
    tb_t1 = slide11.shapes.add_textbox(Inches(0.95), Inches(1.45), Inches(3.45), Inches(0.3))
    tf_t1 = tb_t1.text_frame
    tf_t1.margin_left = tf_t1.margin_top = tf_t1.margin_right = tf_t1.margin_bottom = 0
    pt1 = tf_t1.paragraphs[0]
    pt1.text = "4. EXPERIMENT RUNNER"
    pt1.font.bold = True
    pt1.font.size = Pt(10.5)
    pt1.font.color.rgb = C_BLUE

    if os.path.exists("app_screenshot_experiments.png"):
        slide11.shapes.add_picture("app_screenshot_experiments.png", Inches(0.95), Inches(1.78), Inches(3.45), Inches(2.15))

    tb_d1 = slide11.shapes.add_textbox(Inches(0.95), Inches(4.05), Inches(3.45), Inches(2.7))
    tf_d1 = tb_d1.text_frame
    tf_d1.word_wrap = True
    tf_d1.margin_left = tf_d1.margin_top = tf_d1.margin_right = tf_d1.margin_bottom = 0
    pd1 = tf_d1.paragraphs[0]
    pd1.text = "Key Functionalities:"
    pd1.font.bold = True
    pd1.font.size = Pt(9.5)
    pd1.font.color.rgb = C_NAVY
    items_e1 = [
        "Configurable train/val/test splits and resampling selection (SMOTE).",
        "Automated 5-point data leakage audit validation checks before training.",
        "Real-time pipeline execution streaming and training log output.",
        "Automatic database serialization into reproducible experiment records."
    ]
    for it in items_e1:
        p = tf_d1.add_paragraph()
        p.space_before = Pt(3)
        p.text = f"• {it}"
        p.font.size = Pt(8.5)
        p.font.color.rgb = C_BODY_TEXT

    # Box 2: Comparative Analysis
    c2 = add_card(slide11, Inches(0.8) + w_box + gap, Inches(1.4), w_box, Inches(5.45), C_WHITE, C_BORDER)
    tb_t2 = slide11.shapes.add_textbox(Inches(0.95) + w_box + gap, Inches(1.45), Inches(3.45), Inches(0.3))
    tf_t2 = tb_t2.text_frame
    tf_t2.margin_left = tf_t2.margin_right = tf_t2.margin_top = tf_t2.margin_bottom = 0
    pt2 = tf_t2.paragraphs[0]
    pt2.text = "5. COMPARATIVE ANALYSIS"
    pt2.font.bold = True
    pt2.font.size = Pt(10.5)
    pt2.font.color.rgb = C_EMERALD

    if os.path.exists("app_screenshot_comparison.png"):
        slide11.shapes.add_picture("app_screenshot_comparison.png", Inches(0.95) + w_box + gap, Inches(1.78), Inches(3.45), Inches(2.15))

    tb_d2 = slide11.shapes.add_textbox(Inches(0.95) + w_box + gap, Inches(4.05), Inches(3.45), Inches(2.7))
    tf_d2 = tb_d2.text_frame
    tf_d2.word_wrap = True
    tf_d2.margin_left = tf_d2.margin_top = tf_d2.margin_right = tf_d2.margin_bottom = 0
    pd2 = tf_d2.paragraphs[0]
    pd2.text = "Key Functionalities:"
    pd2.font.bold = True
    pd2.font.size = Pt(9.5)
    pd2.font.color.rgb = C_NAVY
    items_e2 = [
        "Comprehensive Global Benchmark Matrix across all seven models.",
        "Interactive Precision-Recall curves and multi-metric radar charts.",
        "Dynamic metric sorting (PR-AUC, ROC-AUC, F1, Latency, Recall).",
        "Direct tabular model comparison linking scores to deployment SLAs."
    ]
    for it in items_e2:
        p = tf_d2.add_paragraph()
        p.space_before = Pt(3)
        p.text = f"• {it}"
        p.font.size = Pt(8.5)
        p.font.color.rgb = C_BODY_TEXT

    # Box 3: Fraud Detection
    c3 = add_card(slide11, Inches(0.8) + (w_box + gap)*2, Inches(1.4), w_box, Inches(5.45), C_WHITE, C_BORDER)
    tb_t3 = slide11.shapes.add_textbox(Inches(0.95) + (w_box + gap)*2, Inches(1.45), Inches(3.45), Inches(0.3))
    tf_t3 = tb_t3.text_frame
    tf_t3.margin_left = tf_t3.margin_top = tf_t3.margin_right = tf_t3.margin_bottom = 0
    pt3 = tf_t3.paragraphs[0]
    pt3.text = "6. REAL-TIME FRAUD SCORING"
    pt3.font.bold = True
    pt3.font.size = Pt(10.5)
    pt3.font.color.rgb = C_PURPLE

    if os.path.exists("app_screenshot_detection.png"):
        slide11.shapes.add_picture("app_screenshot_detection.png", Inches(0.95) + (w_box + gap)*2, Inches(1.78), Inches(3.45), Inches(2.15))

    tb_d3 = slide11.shapes.add_textbox(Inches(0.95) + (w_box + gap)*2, Inches(4.05), Inches(3.45), Inches(2.7))
    tf_d3 = tb_d3.text_frame
    tf_d3.word_wrap = True
    tf_d3.margin_left = tf_d3.margin_top = tf_d3.margin_right = tf_d3.margin_bottom = 0
    pd3 = tf_d3.paragraphs[0]
    pd3.text = "Key Functionalities:"
    pd3.font.bold = True
    pd3.font.size = Pt(9.5)
    pd3.font.color.rgb = C_NAVY
    items_e3 = [
        "Real-time single transaction scoring with animated risk probability gauge.",
        "Local feature attribution explaining top risk amplifier/reducer coordinates.",
        "Interactive threshold calibration slider (0.0 to 1.0) for gateway simulation.",
        "JSON payload inspection and instant classification decision output."
    ]
    for it in items_e3:
        p = tf_d3.add_paragraph()
        p.space_before = Pt(3)
        p.text = f"• {it}"
        p.font.size = Pt(8.5)
        p.font.color.rgb = C_BODY_TEXT

    # =========================================================================
    # SLIDE 12: EXPERIMENTAL SETUP & BENCHMARK EVALUATION PROTOCOL
    # =========================================================================
    slide12 = create_content_slide("SECTION 8.3", "Experimental Setup: Dataset, Partitioning & Benchmark Protocol", "Standardized, leak-free benchmarking environment designed for rigorous cross-model comparative evaluation", 12)

    left_c = add_card(slide12, Inches(0.8), Inches(1.4), Inches(5.6), Inches(5.45), C_WHITE, C_BORDER)
    tf_lc = left_c.text_frame
    tf_lc.word_wrap = True
    tf_lc.margin_left = tf_lc.margin_right = Inches(0.25)
    tf_lc.margin_top = Inches(0.2)
    p = tf_lc.paragraphs[0]
    p.text = "DATASET & BENCHMARK CONFIGURATION"
    p.font.bold = True
    p.font.size = Pt(11)
    p.font.color.rgb = C_BLUE

    points_ds = [
        ("Source Dataset:", "European Credit Card Fraud Detection benchmark containing N = 284,807 transactions recorded over a two-day period in September 2013."),
        ("Severe Imbalance Prevalence:", "Dataset contains exactly 492 fraudulent transactions (0.172% positive class), representing a 578:1 majority-to-minority skew."),
        ("Feature Representations:", "30 continuous numerical variables: 28 principal components (V1–V28) extracted via PCA to preserve cardholder privacy, plus raw continuous Time and Amount."),
        ("Standardized Benchmark Protocol:", "To ensure controlled, rapid, and reproducible cross-model evaluation across all seven architectures, an official benchmark sample of 5,000 transactions was utilized."),
        ("Partitioning Strategy (70:10:20):", "Partitioned into 70% Train (3,500), 10% Validation (500), and 20% Holdout Test (1,000) using stratified sampling anchored to fixed random_seed = 42.")
    ]
    for b_title, b_desc in points_ds:
        p = tf_lc.add_paragraph()
        p.space_before = Pt(8)
        r1 = p.add_run()
        r1.text = f"• {b_title} "
        r1.font.bold = True
        r1.font.size = Pt(10)
        r1.font.color.rgb = C_NAVY
        r2 = p.add_run()
        r2.text = b_desc
        r2.font.size = Pt(9)
        r2.font.color.rgb = C_BODY_TEXT

    right_c = add_card(slide12, Inches(6.65), Inches(1.4), Inches(5.88), Inches(5.45), C_WHITE, C_BORDER)
    tf_rc = right_c.text_frame
    tf_rc.word_wrap = True
    tf_rc.margin_left = tf_rc.margin_right = Inches(0.25)
    tf_rc.margin_top = Inches(0.2)
    p = tf_rc.paragraphs[0]
    p.text = "RESAMPLING ISOLATION & AUDITED PREPROCESSING"
    p.font.bold = True
    p.font.size = Pt(11)
    p.font.color.rgb = C_EMERALD

    points_prep = [
        ("Training-Only SMOTE Oversampling:", "SMOTE (k_neighbors=4) synthesized 3,488 minority instances in the training partition only, balancing the training set to 3,494 legitimate and 3,494 fraud transactions (6,988 total)."),
        ("100% Uncontaminated Test Holdout:", "Validation (500) and Test (1,000) partitions were preserved completely pristine. The holdout test set contains exactly 998 legitimate and 2 real fraud cases (0.2%), with zero synthetic samples."),
        ("RobustScaler Normalization:", "Features normalized via RobustScaler (median and IQR). Scaler statistics were fitted solely on X_train and applied forward to Val and Test partitions."),
        ("Execution Environment:", "FastAPI, Python 3.13, PyTorch 2.10, TensorFlow 2.20, Scikit-learn 1.8, XGBoost 3.1. Training and evaluation jobs recorded in SQLite database."),
        ("Contextualizing Benchmark Scope:", "The 5,000 transaction benchmark provides a rigorous, controlled evaluation environment. Scaling evaluation to larger corpus partitions is framed as future scope.")
    ]
    for b_title, b_desc in points_prep:
        p = tf_rc.add_paragraph()
        p.space_before = Pt(8)
        r1 = p.add_run()
        r1.text = f"• {b_title} "
        r1.font.bold = True
        r1.font.size = Pt(10)
        r1.font.color.rgb = C_NAVY
        r2 = p.add_run()
        r2.text = b_desc
        r2.font.size = Pt(9)
        r2.font.color.rgb = C_BODY_TEXT

    # =========================================================================
    # SLIDE 13: COMPARATIVE EXPERIMENTAL RESULTS & ANALYSIS
    # =========================================================================
    slide13 = create_content_slide("SECTION 8.4", "Comparative Experimental Results: Primary Findings & Metric Analysis", "Empirical performance across all seven models evaluated on the isolated benchmark test set (PR-AUC focus)", 13)

    table_shape = slide13.shapes.add_table(8, 7, Inches(0.8), Inches(1.35), Inches(11.733), Inches(3.2))
    table = table_shape.table
    table.columns[0].width = Inches(2.2)
    table.columns[1].width = Inches(1.8)
    table.columns[2].width = Inches(1.4)
    table.columns[3].width = Inches(1.4)
    table.columns[4].width = Inches(1.3)
    table.columns[5].width = Inches(1.3)
    table.columns[6].width = Inches(2.333)

    res_headers = ["Algorithm", "AI Paradigm", "PR-AUC (Primary)", "ROC-AUC", "Recall", "Precision", "Benchmark Takeaway"]
    for j, h in enumerate(res_headers):
        cell = table.cell(0, j)
        cell.fill.solid()
        cell.fill.fore_color.rgb = C_SLATE
        p = cell.text_frame.paragraphs[0]
        p.text = h
        p.font.name = FONT_BODY
        p.font.bold = True
        p.font.size = Pt(9.5)
        p.font.color.rgb = C_WHITE
        p.alignment = PP_ALIGN.CENTER

    res_rows = [
        ("Random Forest", "Classical Ensemble", "1.000", "1.000", "1.000", "1.000", "Tied Primary Winner (Zero false alarms)"),
        ("LSTM Recurrent", "Deep Sequence", "1.000", "1.000", "1.000", "1.000", "Tied Primary Winner (Perfect sequence ranking)"),
        ("XGBoost", "Boosted Ensemble", "1.000", "1.000", "0.500", "1.000", "Perfect ranking & precision; threshold sensitive"),
        ("Logistic Regression", "Classical Linear", "1.000", "1.000", "1.000", "0.667", "Optimal speed baseline, 100% recall"),
        ("Autoencoder", "Deep Anomaly", "1.000", "1.000", "1.000", "0.500", "Unsupervised zero-day detection capability"),
        ("Graph Neural Net (GCN)", "Emerging Relational", "1.000", "1.000", "0.000*", "0.000*", "Perfect ranking (PR-AUC 1.0); threshold sensitive"),
        ("Prototypical Net", "Emerging Meta-AI", "1.000", "1.000", "1.000", "0.222", "Rapid few-shot centroid adaptation")
    ]

    for i, row in enumerate(res_rows):
        is_tied = (i in [0, 1])
        for j, val in enumerate(row):
            cell = table.cell(i+1, j)
            cell.fill.solid()
            if is_tied:
                cell.fill.fore_color.rgb = C_LIGHT_GREEN
            else:
                cell.fill.fore_color.rgb = C_WHITE if i % 2 == 0 else C_OFFWHITE
            p = cell.text_frame.paragraphs[0]
            p.text = val
            p.font.name = FONT_BODY
            p.font.size = Pt(9)
            p.font.color.rgb = C_BODY_TEXT
            if j in [0, 2]:
                p.font.bold = True
                p.font.color.rgb = C_BLUE if j == 2 else C_NAVY
            if is_tied and j in [0, 2]:
                p.font.color.rgb = C_EMERALD

    w_card = Inches(3.75)
    gap = Inches(0.24)
    h_obs = Inches(2.2)
    top_obs = Inches(4.75)

    # Observation 1: PR-AUC 1.000
    o1 = add_card(slide13, Inches(0.8), top_obs, w_card, h_obs, C_WHITE, C_BORDER)
    tf_o1 = o1.text_frame
    tf_o1.word_wrap = True
    tf_o1.margin_left = tf_o1.margin_right = Inches(0.18)
    tf_o1.margin_top = Inches(0.14)
    p = tf_o1.paragraphs[0]
    p.text = "1. PR-AUC 1.000 ACROSS ALL 7 MODELS"
    p.font.bold = True
    p.font.size = Pt(9.5)
    p.font.color.rgb = C_BLUE
    p1 = tf_o1.add_paragraph()
    p1.text = "• All seven implemented approaches successfully achieved a reported PR-AUC of 1.000 on the evaluation benchmark.\n• This confirms that every model correctly assigned higher predicted fraud probabilities to the fraud instances than to legitimate transactions across the full ranking spectrum."
    p1.font.size = Pt(8.5)
    p1.font.color.rgb = C_BODY_TEXT

    # Observation 2: RF and LSTM Tied
    o2 = add_card(slide13, Inches(0.8) + w_card + gap, top_obs, w_card, h_obs, C_WHITE, C_BORDER)
    tf_o2 = o2.text_frame
    tf_o2.word_wrap = True
    tf_o2.margin_left = tf_o2.margin_right = Inches(0.18)
    tf_o2.margin_top = Inches(0.14)
    p = tf_o2.paragraphs[0]
    p.text = "2. RANDOM FOREST & LSTM TIED"
    p.font.bold = True
    p.font.size = Pt(9.5)
    p.font.color.rgb = C_EMERALD
    p2 = tf_o2.add_paragraph()
    p2.text = "• Random Forest and LSTM tied as top performers on the reported primary metrics (PR-AUC 1.000, ROC-AUC 1.000, Precision 1.000, Recall 1.000, F1 1.000).\n• Random Forest achieved zero false alarms via tree bagging, while LSTM perfectly modeled sequential feature dynamics."
    p2.font.size = Pt(8.5)
    p2.font.color.rgb = C_BODY_TEXT

    # Observation 3: Ranking vs Threshold
    o3 = add_card(slide13, Inches(0.8) + (w_card + gap)*2, top_obs, w_card, h_obs, C_WHITE, C_BORDER)
    tf_o3 = o3.text_frame
    tf_o3.word_wrap = True
    tf_o3.margin_left = tf_o3.margin_right = Inches(0.18)
    tf_o3.margin_top = Inches(0.14)
    p = tf_o3.paragraphs[0]
    p.text = "3. RANKING VS THRESHOLD DEPENDENCY"
    p.font.bold = True
    p.font.size = Pt(9.5)
    p.font.color.rgb = C_PURPLE
    p3 = tf_o3.add_paragraph()
    p3.text = "• PR-AUC evaluates the continuous ranking of fraud scores, independent of any fixed cut-off threshold.\n• In contrast, precision, recall, and F1 depend heavily on the chosen decision threshold (τ). Models like GCN achieve perfect ranking (PR-AUC 1.0) but require lower operating thresholds (*default τ=0.5 was too high)."
    p3.font.size = Pt(8.5)
    p3.font.color.rgb = C_BODY_TEXT

    # =========================================================================
    # SLIDE 14: PRACTICAL RELEVANCE & INDUSTRIAL DEPLOYMENT STRATEGY
    # =========================================================================
    slide14 = create_content_slide("SECTION 8.5", "Practical Relevance: Tiered Banking Defense & Real-World Impact", "Translating empirical findings into a production multi-stage banking architecture and UN SDG alignment", 14)

    left_c = add_card(slide14, Inches(0.8), Inches(1.4), Inches(7.2), Inches(5.45), C_WHITE, C_BORDER)
    tf_lc = left_c.text_frame
    tf_lc.word_wrap = True
    tf_lc.margin_left = tf_lc.margin_right = Inches(0.22)
    tf_lc.margin_top = Inches(0.18)
    p = tf_lc.paragraphs[0]
    p.text = "FOUR-TIER PRODUCTION BANKING DEFENSE ARCHITECTURE"
    p.font.bold = True
    p.font.size = Pt(10.5)
    p.font.color.rgb = C_BLUE

    if os.path.exists("report_figures/fig_6_1_tiered_defense.png"):
        slide14.shapes.add_picture("report_figures/fig_6_1_tiered_defense.png", Inches(0.95), Inches(1.78), Inches(6.9), Inches(3.4))

    tb_tcap = slide14.shapes.add_textbox(Inches(0.95), Inches(5.3), Inches(6.9), Inches(1.4))
    tf_tc = tb_tcap.text_frame
    tf_tc.word_wrap = True
    tf_tc.margin_left = tf_tc.margin_top = tf_tc.margin_right = tf_tc.margin_bottom = 0
    ptc1 = tf_tc.paragraphs[0]
    ptc1.text = "Multi-Stage Defense Implementation:"
    ptc1.font.bold = True
    ptc1.font.size = Pt(9.5)
    ptc1.font.color.rgb = C_NAVY
    ptc2 = tf_tc.add_paragraph()
    ptc2.text = "• Tier 1 (<1 ms): Logistic Regression filters obvious fraudulent charges within the 20 ms switch SLA.\n• Tier 2 (<100 ms): Random Forest & XGBoost calculate non-linear risk scores; trigger 3D-Secure OTP.\n• Tier 3 (<500 ms): Autoencoders catch zero-day anomalies via reconstruction error (16.8x separation).\n• Tier 4 (Batch): Graph Neural Networks aggregate topological clusters to dismantle organized rings."
    ptc2.font.size = Pt(8.5)
    ptc2.font.color.rgb = C_BODY_TEXT

    right_c = add_card(slide14, Inches(8.2), Inches(1.4), Inches(4.333), Inches(5.45), C_WHITE, C_BORDER)
    tf_rc = right_c.text_frame
    tf_rc.word_wrap = True
    tf_rc.margin_left = tf_rc.margin_right = Inches(0.22)
    tf_rc.margin_top = Inches(0.18)
    p = tf_rc.paragraphs[0]
    p.text = "RELEVANCE TO SUSTAINABLE DEVELOPMENT GOALS"
    p.font.bold = True
    p.font.size = Pt(10.5)
    p.font.color.rgb = C_EMERALD

    sdgs = [
        ("SDG 8: Decent Work & Economic Growth", "Protects financial assets of small businesses and consumer savings from unauthorized cybercrime losses, fostering economic resilience."),
        ("SDG 9: Industry, Innovation & Infrastructure", "Modernizes core digital financial infrastructure through robust, explainable, and production-grade artificial intelligence systems."),
        ("SDG 16: Peace, Justice & Strong Institutions", "Significantly curbs illicit financial flows, organized money laundering syndicates, and financial cybercrime, strengthening institutional trust in digital banking.")
    ]
    for s_title, s_desc in sdgs:
        p = tf_rc.add_paragraph()
        p.space_before = Pt(10)
        r1 = p.add_run()
        r1.text = f"• {s_title}\n"
        r1.font.bold = True
        r1.font.size = Pt(9.5)
        r1.font.color.rgb = C_NAVY
        r2 = p.add_run()
        r2.text = f"  {s_desc}"
        r2.font.size = Pt(8.8)
        r2.font.color.rgb = C_BODY_TEXT

    p_conc = tf_rc.add_paragraph()
    p_conc.space_before = Pt(14)
    r_cc = p_conc.add_run()
    r_cc.text = "Operational Takeaway: No single model solves financial fraud alone. Real-world resilience demands combining fast linear pre-filters, accurate tree ensembles, and unsupervised anomaly detectors."
    r_cc.font.bold = True
    r_cc.font.size = Pt(9)
    r_cc.font.color.rgb = C_BLUE

    # =========================================================================
    # SLIDE 15: 9. CONCLUSION & FUTURE SCOPE
    # =========================================================================
    slide15 = create_content_slide("SECTION 9", "9. Conclusion & Future Scope", "Synthesis of research achievements, operational conclusions, and strategic extensions for future research", 15)

    left_c = add_card(slide15, Inches(0.8), Inches(1.4), Inches(5.6), Inches(5.45), C_WHITE, C_BORDER)
    tf_lc = left_c.text_frame
    tf_lc.word_wrap = True
    tf_lc.margin_left = tf_lc.margin_right = Inches(0.25)
    tf_lc.margin_top = Inches(0.2)
    p = tf_lc.paragraphs[0]
    p.text = "SUMMARY OF RESEARCH CONTRIBUTIONS"
    p.font.bold = True
    p.font.size = Pt(11)
    p.font.color.rgb = C_BLUE

    conclusions = [
        ("Unified Benchmarking Platform (FraudLab):", "Successfully engineered and demonstrated a full-stack research platform evaluating 7 models across Classical ML, Deep Learning, and Emerging AI on identical, audited data splits."),
        ("Tabular Ensembles & Deep Sequence Excellence:", "Empirically validated that Random Forest and LSTM achieve optimal ranking performance on tabular transaction coordinates, tying on primary benchmark metrics."),
        ("Indispensable Role of Unsupervised Anomaly Detection:", "Demonstrated that Autoencoders provide vital zero-day protection (16.8x reconstruction error separation) without requiring historical fraud labels, closing the gap left by supervised classifiers."),
        ("Leakage-Free Methodological Standard:", "Established a rigorous 5-point data leakage audit framework, proving that SMOTE must be restricted strictly to training data to preserve academic validity.")
    ]
    for b_title, b_desc in conclusions:
        p = tf_lc.add_paragraph()
        p.space_before = Pt(8)
        r1 = p.add_run()
        r1.text = f"• {b_title}\n"
        r1.font.bold = True
        r1.font.size = Pt(9.5)
        r1.font.color.rgb = C_NAVY
        r2 = p.add_run()
        r2.text = f"  {b_desc}"
        r2.font.size = Pt(9)
        r2.font.color.rgb = C_BODY_TEXT

    right_c = add_card(slide15, Inches(6.65), Inches(1.4), Inches(5.88), Inches(5.45), C_WHITE, C_BORDER)
    tf_rc = right_c.text_frame
    tf_rc.word_wrap = True
    tf_rc.margin_left = tf_rc.margin_right = Inches(0.25)
    tf_rc.margin_top = Inches(0.2)
    p = tf_rc.paragraphs[0]
    p.text = "STRATEGIC FUTURE RESEARCH SCOPE"
    p.font.bold = True
    p.font.size = Pt(11)
    p.font.color.rgb = C_PURPLE

    future_scope = [
        ("Scaling to Full 284,807 Transaction Corpus:", "Extend the evaluation from the standardized 5,000 transaction benchmark to the complete 284K dataset using distributed compute clusters (Apache Spark / Ray)."),
        ("Multi-Relational Heterogeneous Graphs:", "Expand GNN models to ingest explicit relational foreign keys (Merchant IDs, Device Fingerprints, IP clusters, and Shared Cardholder Entities) when available in non-anonymized streams."),
        ("Federated Privacy-Preserving Meta-Learning:", "Deploy Prototypical Networks across multi-bank federated environments to train collaborative fraud models without exchanging sensitive customer transaction records."),
        ("Online Continuous Drift Adaptation:", "Integrate dynamic concept drift detection (ADWIN) to continuously adjust decision thresholds as spending behaviors shift across seasonal cycles.")
    ]
    for b_title, b_desc in future_scope:
        p = tf_rc.add_paragraph()
        p.space_before = Pt(8)
        r1 = p.add_run()
        r1.text = f"• {b_title}\n"
        r1.font.bold = True
        r1.font.size = Pt(9.5)
        r1.font.color.rgb = C_NAVY
        r2 = p.add_run()
        r2.text = f"  {b_desc}"
        r2.font.size = Pt(9)
        r2.font.color.rgb = C_BODY_TEXT

    p_fcall = tf_rc.add_paragraph()
    p_fcall.space_before = Pt(12)
    r_fc = p_fcall.add_run()
    r_fc.text = "Final Assessment: FraudLab proves that practical fraud prevention requires a hybrid synthesis of high-speed linear pre-filters, accurate tree ensembles, and adaptive emerging AI."
    r_fc.font.bold = True
    r_fc.font.size = Pt(9.5)
    r_fc.font.color.rgb = C_BLUE

    # =========================================================================
    # SLIDE 16: 10. REFERENCES (IEEE Citation Standard)
    # =========================================================================
    slide16 = create_content_slide("SECTION 10", "10. References: Standard Technical & Academic Citations", "Formatted in accordance with standard IEEE citation guidelines covering classical ML, deep learning, and emerging AI", 16)

    ref_w = Inches(5.7)
    ref_h = Inches(5.45)

    c_left = add_card(slide16, Inches(0.8), Inches(1.4), ref_w, ref_h, C_WHITE, C_BORDER)
    tf_l = c_left.text_frame
    tf_l.word_wrap = True
    tf_l.margin_left = tf_l.margin_right = Inches(0.2)
    tf_l.margin_top = Inches(0.15)
    p = tf_l.paragraphs[0]
    p.text = "CLASSICAL ML & ENSEMBLE REFERENCES"
    p.font.bold = True
    p.font.size = Pt(9.5)
    p.font.color.rgb = C_BLUE

    refs_l = [
        "[1] G. Airlangga, \"Comparative Analysis of Machine Learning Models for Credit Card Fraud Detection in Imbalanced Datasets,\" J. Computer Networks, Architecture and High Performance Computing, vol. 6, no. 2, 2024.",
        "[2] E. Btoush, T. Kobbaey, H. Tamimi, and X. Zhou, \"Machine Learning-Based Cyber Fraud Detection: A Comparative Study of Resampling Methods for Imbalanced Credit Card Data,\" Applied Sciences, vol. 16, no. 2, p. 850, 2026.",
        "[3] D. P. Prabha and C. V. Priscilla, \"A Combined Framework Based on LSTM Autoencoder and XGBoost with Adaptive Threshold Classification for Credit Card Fraud Detection,\" The Scientific Temper, vol. 15, no. 2, pp. 2216–2224, 2024.",
        "[4] M. G. Wijaya, M. F. Pinaringgi, A. Y. Zakiyyah, and Meiliana, \"Comparative Analysis of Machine Learning Algorithms and Data Balancing Techniques for Credit Card Fraud Detection,\" Procedia Computer Science, vol. 245, pp. 677–688, 2024.",
        "[5] E. Ileberi, Y. Sun, and Z. Wang, \"A Machine Learning Based Credit Card Fraud Detection Using the GA Algorithm for Feature Selection,\" J. Big Data, vol. 9, no. 1, p. 24, 2022.",
        "[6] I. D. Mienye and Y. Sun, \"A Deep Learning Ensemble With Data Resampling for Credit Card Fraud Detection,\" IEEE Access, vol. 11, pp. 30628–30638, 2023."
    ]
    for r_text in refs_l:
        p = tf_l.add_paragraph()
        p.space_before = Pt(6)
        p.text = r_text
        p.font.size = Pt(8)
        p.font.color.rgb = C_BODY_TEXT

    c_right = add_card(slide16, Inches(6.8), Inches(1.4), ref_w, ref_h, C_WHITE, C_BORDER)
    tf_r = c_right.text_frame
    tf_r.word_wrap = True
    tf_r.margin_left = tf_r.margin_right = Inches(0.2)
    tf_r.margin_top = Inches(0.15)
    p = tf_r.paragraphs[0]
    p.text = "DEEP LEARNING, SURVEYS & EMERGING AI REFERENCES"
    p.font.bold = True
    p.font.size = Pt(9.5)
    p.font.color.rgb = C_PURPLE

    refs_r = [
        "[7] F. K. Alarfaj, I. Malik, H. U. Khan, N. Almusallam, M. Ramzan, and M. Ahmed, \"Credit Card Fraud Detection Using State-of-the-Art Machine Learning and Deep Learning Algorithms,\" IEEE Access, vol. 10, pp. 39700–39715, 2022.",
        "[8] K. G. Dastidar, O. Caelen, and M. Granitzer, \"Machine Learning Methods for Credit Card Fraud Detection: A Survey,\" IEEE Access, vol. 12, pp. 158939–158961, 2024.",
        "[9] I. D. Mienye and N. Jere, \"Deep Learning for Credit Card Fraud Detection: A Review of Algorithms, Challenges, and Solutions,\" IEEE Access, vol. 12, pp. 96893–96910, 2024.",
        "[10] H. Fanai and H. Abbasimehr, \"A Novel Combined Approach Based on Deep Autoencoder and Deep Classifiers for Credit Card Fraud Detection,\" Expert Systems with Applications, vol. 217, p. 119562, 2023.",
        "[11] W. Zheng, L. Yan, C. Gou, and F.-Y. Wang, \"Federated Meta-Learning for Fraudulent Credit Card Detection,\" IJCAI Proceedings, 2020/2025.",
        "[12] A. Cherif, H. Ammar, M. Kalkatawi, S. Alshehri, and A. Imine, \"Encoder–Decoder Graph Neural Network for Credit Card Fraud Detection,\" Journal of Financial Crime / Res., 2024."
    ]
    for r_text in refs_r:
        p = tf_r.add_paragraph()
        p.space_before = Pt(6)
        p.text = r_text
        p.font.size = Pt(8)
        p.font.color.rgb = C_BODY_TEXT

    # =========================================================================
    # SLIDE 17: 11. ADDITIONAL DOCUMENTS & LIVE DEMONSTRATION
    # =========================================================================
    slide17 = create_content_slide("SECTION 11", "11. Additional Documents, Live Demonstration & Acknowledgements", "Live implementation verification, project artifacts, codebase access, and institutional acknowledgements", 17)

    left_c = add_card(slide17, Inches(0.8), Inches(1.4), Inches(5.6), Inches(5.45), C_WHITE, C_BORDER)
    tf_lc = left_c.text_frame
    tf_lc.word_wrap = True
    tf_lc.margin_left = tf_lc.margin_right = Inches(0.25)
    tf_lc.margin_top = Inches(0.2)
    p = tf_lc.paragraphs[0]
    p.text = "FRAUDLAB LIVE PLATFORM & RESEARCH ARTIFACTS"
    p.font.bold = True
    p.font.size = Pt(11)
    p.font.color.rgb = C_BLUE

    artifacts = [
        ("Interactive Web Application:", "Full-stack implementation running locally at 127.0.0.1:8000 (FastAPI Swagger docs) and localhost:5173 (React/TypeScript dashboard)."),
        ("Comprehensive Seminar Technical Report:", "Complete 6-chapter academic research document detailing theoretical derivations, experimental protocols, and literature reviews."),
        ("Full Reproducible Codebase:", "Modular codebase containing backend routers, dataset loaders, preprocessing pipelines, training manager, and 7 model implementations."),
        ("Serialized Model Weights & Audit Suite:", "Pre-trained model artifacts (.weights.h5, .pt, joblib) and automated 5-point data leakage audit test scripts."),
        ("Ready for Live Demonstration:", "Platform primed for live transaction inference, dynamic threshold calibration, and interactive model comparative analysis.")
    ]
    for b_title, b_desc in artifacts:
        p = tf_lc.add_paragraph()
        p.space_before = Pt(8)
        r1 = p.add_run()
        r1.text = f"• {b_title}\n"
        r1.font.bold = True
        r1.font.size = Pt(9.5)
        r1.font.color.rgb = C_NAVY
        r2 = p.add_run()
        r2.text = f"  {b_desc}"
        r2.font.size = Pt(9)
        r2.font.color.rgb = C_BODY_TEXT

    right_c = add_card(slide17, Inches(6.65), Inches(1.4), Inches(5.88), Inches(5.45), C_WHITE, C_BORDER)
    tf_rc = right_c.text_frame
    tf_rc.word_wrap = True
    tf_rc.margin_left = tf_rc.margin_right = Inches(0.25)
    tf_rc.margin_top = Inches(0.2)
    p = tf_rc.paragraphs[0]
    p.text = "ACKNOWLEDGEMENTS"
    p.font.bold = True
    p.font.size = Pt(11)
    p.font.color.rgb = C_EMERALD

    p_a1 = tf_rc.add_paragraph()
    p_a1.space_before = Pt(8)
    p_a1.text = "• Sincere gratitude to Seminar Guide Dr. Sujata Deshmukh, Professor, Department of Computer Engineering, for her invaluable guidance, rigorous academic scrutiny, and constant encouragement throughout this research."
    p_a1.font.size = Pt(9.5)
    p_a1.font.color.rgb = C_BODY_TEXT

    p_a2 = tf_rc.add_paragraph()
    p_a2.space_before = Pt(8)
    p_a2.text = "• Sincere thanks to Fr. Conceicao Rodrigues College of Engineering (Fr. CRCE), Bandra (W), Mumbai, and the Department of Computer Engineering for providing the research facilities, computational resources, and academic environment."
    p_a2.font.size = Pt(9.5)
    p_a2.font.color.rgb = C_BODY_TEXT

    if os.path.exists("crce_logo.png"):
        slide17.shapes.add_picture("crce_logo.png", Inches(7.7), Inches(3.6), Inches(3.8), Inches(1.15))

    thank_box = add_card(slide17, Inches(6.9), Inches(5.0), Inches(5.38), Inches(1.6), C_LIGHT_BLUE, C_BLUE)
    tf_th = thank_box.text_frame
    tf_th.word_wrap = True
    tf_th.margin_left = tf_th.margin_right = Inches(0.2)
    tf_th.margin_top = Inches(0.2)
    pt1 = tf_th.paragraphs[0]
    pt1.text = "THANK YOU!"
    pt1.font.name = FONT_TITLE
    pt1.font.size = Pt(22)
    pt1.font.bold = True
    pt1.font.color.rgb = C_BLUE
    pt1.alignment = PP_ALIGN.CENTER
    
    pt2 = tf_th.add_paragraph()
    pt2.text = "Questions & Technical Demonstration Discussion"
    pt2.font.name = FONT_BODY
    pt2.font.size = Pt(12)
    pt2.font.bold = True
    pt2.font.color.rgb = C_NAVY
    pt2.alignment = PP_ALIGN.CENTER

    output_filename = "FraudLab_BE_Seminar_Presentation.pptx"
    prs.save(output_filename)
    print(f"Presentation successfully created and saved as '{output_filename}'! Total slides: {len(prs.slides)}")

if __name__ == "__main__":
    create_presentation()
