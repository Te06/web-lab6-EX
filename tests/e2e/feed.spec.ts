import { expect, test } from '@playwright/test';
import { mkdir } from 'node:fs/promises';
import { resolve } from 'node:path';

async function evidence(page: import('@playwright/test').Page, file: string, fullPage = false) {
  const path = resolve(process.cwd(), 'web-lab6-evidence', file);
  await mkdir(resolve(path, '..'), { recursive: true });
  await page.screenshot({ path, fullPage });
}

test('renders integrated evidence feed and sample disclosures', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { name: /Chia sẻ minh chứng/i })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Nhật ký trận đấu' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Gửi minh chứng' })).toBeVisible();
  await expect(page.getByText(/không phải dữ liệu thật/i)).toBeVisible();
  await expect(page.getByRole('button', { name: 'Thích bài viết' })).toBeVisible();
  await evidence(page, 'ex0/sprint1/01-integrated-feed.png', true);
  await evidence(page, 'ex1/sprint2/01-upload-form.png');
});

test('exposes accessible post actions and toggles pressed state', async ({ page }) => {
  await page.goto('/');
  const like = page.getByRole('button', { name: 'Thích bài viết' });
  await expect(like).toHaveAttribute('aria-pressed', 'false');
  await like.click();
  await expect(page.getByRole('button', { name: 'Bỏ thích bài viết' })).toHaveAttribute('aria-pressed', 'true');
  await expect(page.getByRole('button', { name: 'Xác minh bài viết' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Chia sẻ bài viết' })).toBeVisible();
  await evidence(page, 'ex0/ex0-2/01-feed-actions.png');
  await page.getByRole('button', { name: 'Thích bài viết' }).click();
  await evidence(page, 'ex0/ex0-2/02-liked-state.png');
});

test('opens the account dialog with associated labels', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Đăng nhập' }).click();
  const dialog = page.getByRole('dialog', { name: 'Đăng nhập' });
  await expect(dialog).toBeVisible();
  await expect(dialog.getByLabel('Email')).toBeVisible();
  await expect(dialog.getByLabel('Mật khẩu')).toBeVisible();
  await evidence(page, 'ex0/ex0-1/01-sign-in-dialog.png');
  await dialog.getByRole('button', { name: /tạo tài khoản|đăng ký/i }).click();
  const registration = page.getByRole('dialog', { name: 'Tạo tài khoản' });
  await expect(registration.getByLabel('Tên hiển thị')).toBeVisible();
  await evidence(page, 'ex0/ex0-1/02-registration-dialog.png');
});

test('shows the career skills section', async ({ page }) => {
  await page.goto('/#career');
  await expect(page.getByRole('heading', { name: /kỹ năng/i }).last()).toBeVisible();
  await evidence(page, 'ex3/ex3-2/01-career-skills.png');
});
