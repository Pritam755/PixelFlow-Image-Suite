import { PDFDocument, rgb, StandardFonts, type PDFFont, type PDFPage } from 'pdf-lib';
import type { ResumeData } from '../types/resume';
import {
  formatDateRange,
  getResumePageDimensionsPt,
  hexToNormalizedRgb,
  parseBulletLines,
  sanitizePdfText,
  wrapTextToWidth,
} from './resumeHelpers';

const INK_DARK = rgb(15 / 255, 23 / 255, 42 / 255);
const INK_BODY = rgb(51 / 255, 65 / 255, 85 / 255);
const INK_MUTED = rgb(100 / 255, 116 / 255, 139 / 255);
const RULE_LIGHT = rgb(226 / 255, 232 / 255, 240 / 255);

interface DrawContext {
  doc: PDFDocument;
  page: PDFPage;
  pageWidth: number;
  pageHeight: number;
  marginX: number;
  marginTop: number;
  marginBottom: number;
  contentWidth: number;
  y: number;
  regular: PDFFont;
  bold: PDFFont;
  italic: PDFFont;
  accent: ReturnType<typeof rgb>;
  template: ResumeData['style']['template'];
}

function addPageWithMargin(ctx: DrawContext): void {
  ctx.page = ctx.doc.addPage([ctx.pageWidth, ctx.pageHeight]);
  ctx.y = ctx.pageHeight - ctx.marginTop;
  if (ctx.template === 'modern') {
    ctx.page.drawRectangle({
      x: 0,
      y: ctx.pageHeight - 6,
      width: ctx.pageWidth,
      height: 6,
      color: ctx.accent,
    });
  }
}

function ensureSpace(ctx: DrawContext, neededHeight: number): void {
  if (ctx.y - neededHeight < ctx.marginBottom) {
    addPageWithMargin(ctx);
  }
}

function drawSectionHeading(ctx: DrawContext, title: string): void {
  ensureSpace(ctx, 28);
  ctx.y -= 12;
  const label = sanitizePdfText(ctx.template === 'classic' ? title.toUpperCase() : title.toUpperCase());

  if (ctx.template === 'modern') {
    ctx.page.drawRectangle({
      x: ctx.marginX,
      y: ctx.y - 1.5,
      width: 3,
      height: 11,
      color: ctx.accent,
    });
    ctx.page.drawText(label, {
      x: ctx.marginX + 9,
      y: ctx.y,
      size: 9.5,
      font: ctx.bold,
      color: ctx.accent,
    });
    ctx.y -= 5;
    ctx.page.drawLine({
      start: { x: ctx.marginX, y: ctx.y },
      end: { x: ctx.marginX + ctx.contentWidth, y: ctx.y },
      thickness: 0.6,
      color: RULE_LIGHT,
    });
  } else if (ctx.template === 'classic') {
    ctx.page.drawText(label, {
      x: ctx.marginX,
      y: ctx.y,
      size: 10,
      font: ctx.bold,
      color: INK_DARK,
    });
    ctx.y -= 4;
    ctx.page.drawLine({
      start: { x: ctx.marginX, y: ctx.y },
      end: { x: ctx.marginX + ctx.contentWidth, y: ctx.y },
      thickness: 0.9,
      color: ctx.accent,
    });
  } else {
    ctx.page.drawText(label, {
      x: ctx.marginX,
      y: ctx.y,
      size: 8.5,
      font: ctx.bold,
      color: INK_MUTED,
    });
    ctx.y -= 5;
    ctx.page.drawLine({
      start: { x: ctx.marginX, y: ctx.y },
      end: { x: ctx.marginX + ctx.contentWidth, y: ctx.y },
      thickness: 0.5,
      color: RULE_LIGHT,
    });
  }
  ctx.y -= 12;
}

function drawWrappedText(
  ctx: DrawContext,
  text: string,
  options: {
    x?: number;
    maxWidth?: number;
    size: number;
    lineHeight: number;
    font: PDFFont;
    color: ReturnType<typeof rgb>;
  }
): void {
  const x = options.x ?? ctx.marginX;
  const maxWidth = options.maxWidth ?? ctx.contentWidth;
  const lines = wrapTextToWidth(text, maxWidth, (s) =>
    options.font.widthOfTextAtSize(s, options.size)
  );
  for (const line of lines) {
    ensureSpace(ctx, options.lineHeight);
    ctx.page.drawText(line, {
      x,
      y: ctx.y,
      size: options.size,
      font: options.font,
      color: options.color,
    });
    ctx.y -= options.lineHeight;
  }
}

export async function generateResumePdfBlob(data: ResumeData): Promise<Blob> {
  const doc = await PDFDocument.create();
  const { width: pageWidth, height: pageHeight } = getResumePageDimensionsPt(data.style.pageSize);
  const { r, g, b } = hexToNormalizedRgb(data.style.accentColor);
  const accent = rgb(r, g, b);

  const isClassic = data.style.template === 'classic';
  const regular = await doc.embedFont(
    isClassic ? StandardFonts.TimesRoman : StandardFonts.Helvetica
  );
  const bold = await doc.embedFont(
    isClassic ? StandardFonts.TimesRomanBold : StandardFonts.HelveticaBold
  );
  const italic = await doc.embedFont(
    isClassic ? StandardFonts.TimesRomanItalic : StandardFonts.HelveticaOblique
  );

  const marginX = 46;
  const marginTop = 44;
  const marginBottom = 42;
  const contentWidth = pageWidth - marginX * 2;

  const page = doc.addPage([pageWidth, pageHeight]);
  const ctx: DrawContext = {
    doc,
    page,
    pageWidth,
    pageHeight,
    marginX,
    marginTop,
    marginBottom,
    contentWidth,
    y: pageHeight - marginTop,
    regular,
    bold,
    italic,
    accent,
    template: data.style.template,
  };

  if (data.style.template === 'modern') {
    ctx.page.drawRectangle({
      x: 0,
      y: pageHeight - 7,
      width: pageWidth,
      height: 7,
      color: accent,
    });
    ctx.y -= 4;
  }

  // Header Block
  const fullName = sanitizePdfText(data.personal.fullName.trim()) || 'Your Name';
  const jobTitle = sanitizePdfText(data.personal.jobTitle.trim());
  const contactParts = [
    data.personal.email,
    data.personal.phone,
    data.personal.location,
    data.personal.website,
  ]
    .map((p) => sanitizePdfText(p.trim()))
    .filter(Boolean);
  const contactLine = contactParts.join('  |  ');

  if (data.style.template === 'classic') {
    const nameSize = 24;
    const nameWidth = bold.widthOfTextAtSize(fullName, nameSize);
    ctx.page.drawText(fullName, {
      x: (pageWidth - nameWidth) / 2,
      y: ctx.y,
      size: nameSize,
      font: bold,
      color: INK_DARK,
    });
    ctx.y -= 17;

    if (jobTitle) {
      const titleSize = 11.5;
      const titleWidth = italic.widthOfTextAtSize(jobTitle, titleSize);
      ctx.page.drawText(jobTitle, {
        x: (pageWidth - titleWidth) / 2,
        y: ctx.y,
        size: titleSize,
        font: italic,
        color: accent,
      });
      ctx.y -= 14;
    }

    if (contactLine) {
      const cLines = wrapTextToWidth(contactLine, contentWidth, (s) =>
        regular.widthOfTextAtSize(s, 9)
      );
      for (const cl of cLines) {
        const w = regular.widthOfTextAtSize(cl, 9);
        ctx.page.drawText(cl, {
          x: (pageWidth - w) / 2,
          y: ctx.y,
          size: 9,
          font: regular,
          color: INK_MUTED,
        });
        ctx.y -= 12;
      }
    }
    ctx.y -= 4;
  } else {
    const nameSize = data.style.template === 'minimal' ? 22 : 24;
    ctx.page.drawText(fullName, {
      x: marginX,
      y: ctx.y,
      size: nameSize,
      font: bold,
      color: INK_DARK,
    });
    ctx.y -= 16;

    if (jobTitle) {
      ctx.page.drawText(jobTitle, {
        x: marginX,
        y: ctx.y,
        size: 11.5,
        font: bold,
        color: data.style.template === 'minimal' ? INK_MUTED : accent,
      });
      ctx.y -= 14;
    }

    if (contactLine) {
      drawWrappedText(ctx, contactLine, {
        size: 9,
        lineHeight: 12,
        font: regular,
        color: INK_MUTED,
      });
    }
    ctx.y -= 2;
    ctx.page.drawLine({
      start: { x: marginX, y: ctx.y },
      end: { x: marginX + contentWidth, y: ctx.y },
      thickness: data.style.template === 'modern' ? 1 : 0.6,
      color: RULE_LIGHT,
    });
    ctx.y -= 6;
  }

  // Summary
  if (data.personal.summary.trim()) {
    drawSectionHeading(ctx, 'Summary');
    drawWrappedText(ctx, data.personal.summary, {
      size: 9.5,
      lineHeight: 13.5,
      font: regular,
      color: INK_BODY,
    });
    ctx.y -= 2;
  }

  // Experience
  if (data.experience.length > 0) {
    drawSectionHeading(ctx, 'Experience');
    for (let i = 0; i < data.experience.length; i++) {
      const exp = data.experience[i];
      ensureSpace(ctx, 40);

      const roleText = sanitizePdfText(exp.role.trim() || 'Role Title');
      const dateText = sanitizePdfText(formatDateRange(exp.startDate, exp.endDate, exp.current));
      const dateWidth = dateText ? regular.widthOfTextAtSize(dateText, 9) : 0;

      ctx.page.drawText(roleText, {
        x: marginX,
        y: ctx.y,
        size: 10.5,
        font: bold,
        color: INK_DARK,
      });

      if (dateText) {
        ctx.page.drawText(dateText, {
          x: marginX + contentWidth - dateWidth,
          y: ctx.y,
          size: 9,
          font: regular,
          color: INK_MUTED,
        });
      }
      ctx.y -= 13;

      const metaParts = [exp.company, exp.location]
        .map((m) => sanitizePdfText(m.trim()))
        .filter(Boolean);
      if (metaParts.length > 0) {
        ctx.page.drawText(metaParts.join('  ·  '), {
          x: marginX,
          y: ctx.y,
          size: 9.2,
          font: italic,
          color: data.style.template === 'classic' ? INK_BODY : accent,
        });
        ctx.y -= 12.5;
      }

      const bullets = parseBulletLines(exp.bullets);
      for (const bullet of bullets) {
        ensureSpace(ctx, 14);
        ctx.page.drawText('-', {
          x: marginX + 4,
          y: ctx.y,
          size: 9.2,
          font: bold,
          color: accent,
        });
        drawWrappedText(ctx, bullet, {
          x: marginX + 14,
          maxWidth: contentWidth - 14,
          size: 9.2,
          lineHeight: 13,
          font: regular,
          color: INK_BODY,
        });
      }

      if (i < data.experience.length - 1) {
        ctx.y -= 7;
      }
    }
  }

  // Projects
  if (data.projects.length > 0) {
    drawSectionHeading(ctx, 'Projects');
    for (let i = 0; i < data.projects.length; i++) {
      const proj = data.projects[i];
      ensureSpace(ctx, 32);

      const projName = sanitizePdfText(proj.name.trim() || 'Project Name');
      const linkText = sanitizePdfText(proj.link.trim());
      const linkWidth = linkText ? regular.widthOfTextAtSize(linkText, 8.6) : 0;

      ctx.page.drawText(projName, {
        x: marginX,
        y: ctx.y,
        size: 10,
        font: bold,
        color: INK_DARK,
      });

      if (linkText) {
        ctx.page.drawText(linkText, {
          x: marginX + contentWidth - linkWidth,
          y: ctx.y,
          size: 8.6,
          font: regular,
          color: accent,
        });
      }
      ctx.y -= 12;

      if (proj.roleOrTech.trim()) {
        ctx.page.drawText(sanitizePdfText(proj.roleOrTech.trim()), {
          x: marginX,
          y: ctx.y,
          size: 8.8,
          font: italic,
          color: INK_MUTED,
        });
        ctx.y -= 12;
      }

      if (proj.description.trim()) {
        drawWrappedText(ctx, proj.description, {
          size: 9.2,
          lineHeight: 13,
          font: regular,
          color: INK_BODY,
        });
      }

      if (i < data.projects.length - 1) {
        ctx.y -= 6;
      }
    }
  }

  // Education
  if (data.education.length > 0) {
    drawSectionHeading(ctx, 'Education');
    for (let i = 0; i < data.education.length; i++) {
      const edu = data.education[i];
      ensureSpace(ctx, 32);

      const degree = sanitizePdfText(edu.degree.trim() || 'Degree');
      const gradDate = sanitizePdfText(edu.graduationDate.trim());
      const gradWidth = gradDate ? regular.widthOfTextAtSize(gradDate, 9) : 0;

      ctx.page.drawText(degree, {
        x: marginX,
        y: ctx.y,
        size: 10,
        font: bold,
        color: INK_DARK,
      });

      if (gradDate) {
        ctx.page.drawText(gradDate, {
          x: marginX + contentWidth - gradWidth,
          y: ctx.y,
          size: 9,
          font: regular,
          color: INK_MUTED,
        });
      }
      ctx.y -= 12.5;

      const schoolMeta = [edu.school, edu.location]
        .map((s) => sanitizePdfText(s.trim()))
        .filter(Boolean)
        .join('  ·  ');
      if (schoolMeta) {
        ctx.page.drawText(schoolMeta, {
          x: marginX,
          y: ctx.y,
          size: 9.2,
          font: italic,
          color: INK_BODY,
        });
        ctx.y -= 12;
      }

      if (edu.details.trim()) {
        drawWrappedText(ctx, edu.details, {
          size: 8.8,
          lineHeight: 12.2,
          font: regular,
          color: INK_MUTED,
        });
      }

      if (i < data.education.length - 1) {
        ctx.y -= 5;
      }
    }
  }

  // Skills
  if (data.skills.length > 0) {
    drawSectionHeading(ctx, 'Skills');
    const skillsText = data.skills.map((s) => sanitizePdfText(s)).filter(Boolean).join('  ·  ');
    drawWrappedText(ctx, skillsText, {
      size: 9.2,
      lineHeight: 13.5,
      font: regular,
      color: INK_BODY,
    });
  }

  doc.setTitle(`${fullName} - Resume`);
  doc.setCreator('PixelFlows Resume Builder');

  const pdfBytes = await doc.save();
  const copy = new Uint8Array(pdfBytes.byteLength);
  copy.set(pdfBytes);
  return new Blob([copy], { type: 'application/pdf' });
}
