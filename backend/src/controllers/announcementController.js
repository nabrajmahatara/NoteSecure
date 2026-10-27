import crypto from 'crypto';
import { z } from 'zod';
import AppSetting from '../models/AppSetting.js';

const isSafeLink = value => !value || value.startsWith('/') || /^https:\/\//i.test(value);
const isColor = value => /^#[0-9a-f]{6}$/i.test(value);
const slideSchema = z.object({
  id: z.string().min(8).max(80).optional(),
  emoji: z.string().trim().min(1).max(12),
  title: z.string().trim().min(1).max(90),
  message: z.string().trim().min(1).max(240),
  kind: z.enum(['celebration', 'seasonal', 'notice', 'ad']),
  placement: z.enum(['corner', 'top']).default('corner'),
  endsAt: z.string().datetime().optional().or(z.literal('')).default(''),
  imageUrl: z.string().trim().max(1000).optional().default(''),
  backgroundColor: z.string().trim().default('#172235'),
  textColor: z.string().trim().default('#f8fafc'),
  accentColor: z.string().trim().default('#f59e0b'),
  linkLabel: z.string().trim().max(40).optional().default(''),
  href: z.string().trim().max(500).optional().default(''),
  enabled: z.boolean().default(true)
}).superRefine((slide, context) => {
  if (!isSafeLink(slide.href)) context.addIssue({ code: z.ZodIssueCode.custom, message: 'Links must use HTTPS or start with /' });
  if (slide.imageUrl && !/^https:\/\//i.test(slide.imageUrl)) context.addIssue({ code: z.ZodIssueCode.custom, message: 'Image URLs must use HTTPS' });
  for (const field of ['backgroundColor', 'textColor', 'accentColor']) if (!isColor(slide[field])) context.addIssue({ code: z.ZodIssueCode.custom, message: 'Colors must use a six-digit hex value' });
  if (slide.href && !slide.linkLabel) context.addIssue({ code: z.ZodIssueCode.custom, message: 'A link label is required when a link is set' });
});
const payloadSchema = z.object({ slides: z.array(slideSchema).max(6) });
const clean = slides => slides.map(slide => ({ ...slide, id: slide.id || crypto.randomUUID() }));

export async function publicAnnouncements(req, res, next) {
  try {
    const setting = await AppSetting.findOne({ key: 'siteAnnouncements' }).lean();
    const slides = Array.isArray(setting?.value?.slides) ? setting.value.slides : [];
    res.set('Cache-Control', 'public, max-age=60').json({ slides: slides.filter(slide => slide?.enabled && isSafeLink(slide.href) && (!slide.imageUrl || /^https:\/\//i.test(slide.imageUrl)) && isColor(slide.backgroundColor || '#172235') && isColor(slide.textColor || '#f8fafc') && isColor(slide.accentColor || '#f59e0b')).map(({ id, emoji, title, message, kind, placement, endsAt, imageUrl, backgroundColor, textColor, accentColor, linkLabel, href }) => ({ id, emoji, title, message, kind, placement, endsAt, imageUrl, backgroundColor, textColor, accentColor, linkLabel, href })) });
  } catch (error) { next(error); }
}

export async function adminAnnouncements(req, res, next) {
  try {
    const setting = await AppSetting.findOne({ key: 'siteAnnouncements' }).lean();
    res.set('Cache-Control', 'no-store').json({ slides: Array.isArray(setting?.value?.slides) ? setting.value.slides : [] });
  } catch (error) { next(error); }
}

export async function updateAnnouncements(req, res, next) {
  try {
    const { slides } = payloadSchema.parse(req.body);
    const value = { slides: clean(slides) };
    await AppSetting.findOneAndUpdate({ key: 'siteAnnouncements' }, { $set: { value } }, { upsert: true, new: true });
    req.io?.emit('announcements:updated');
    res.json(value);
  } catch (error) { next(error); }
}
