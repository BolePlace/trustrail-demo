import {test,expect} from '@playwright/test';

test.describe('TrustRail quality gate',()=>{
  test('Landing keeps the approved English hero and accessible demo CTA',async({page})=>{
    await page.goto('/landing/');
    await expect(page.getByRole('heading',{name:'Programmable protection'})).toBeVisible();
    await expect(page.getByText('让可验证的风险事件')).toHaveCount(0);
    const demo=page.getByRole('link',{name:'View demo'});
    await expect(demo).toBeVisible();
    await expect(demo).toHaveAttribute('href','/protect/');
    await demo.focus();
    await expect(demo).toBeFocused();
    await expect(page.locator('h1')).toHaveCount(1);
  });

  test('Protect exposes the three Beta products and simulated policy flow',async({page})=>{
    await page.goto('/protect/');
    await expect(page.getByRole('heading',{name:'Risk Scan'})).toBeVisible();
    await page.getByRole('button',{name:'选择保障方向'}).click();
    await expect(page.getByText('交易所提币流动性保障')).toBeVisible();
    await expect(page.getByText('链与排序器停机保障')).toBeVisible();
    await expect(page.getByText('验证者罚没保障')).toBeVisible();
    await page.getByText('验证者罚没保障').click();
    await page.getByRole('button',{name:'继续报价'}).click();
    await expect(page.getByRole('heading',{name:'Quote'})).toBeVisible();
    await page.getByRole('button',{name:'查看模拟保单'}).click();
    await page.getByRole('button',{name:'创建模拟保单'}).click();
    await expect(page.getByRole('heading',{name:'Policy'})).toBeVisible();
    await expect(page.getByText('模拟保单已创建')).toBeVisible();
  });

  test('Console shows RBAC context and Partner API ingestion evidence',async({page})=>{
    await page.goto('/console/');
    await expect(page.getByText('TrustRail Demo Organization')).toBeVisible();
    await expect(page.getByText('Simulation-only · 无真实登录')).toBeVisible();
    await page.getByRole('button',{name:'Partner API'}).click();
    await expect(page.getByText('RiskEvent ingestion contract')).toBeVisible();
    await page.getByRole('button',{name:'运行模拟 ingestion'}).click();
    await expect(page.getByText('validation passed')).toBeVisible();
    await expect(page.getByText(/EvidencePacket/)).toBeVisible();
    await page.getByRole('button',{name:'运行模拟 ingestion'}).click();
    await expect(page.getByText('duplicate blocked')).toBeVisible();
    await page.getByRole('button',{name:'冲突证据回放'}).click();
    await expect(page.getByText('conflicted')).toBeVisible();
    await expect(page.getByText('人工复核')).toBeVisible();
    await page.getByRole('button',{name:'无效 payload'}).click();
    await expect(page.getByText('schema invalid')).toBeVisible();
    await expect(page.getByText('payload.invalid')).toBeVisible();
    await page.getByRole('button',{name:'过期来源'}).click();
    await expect(page.getByText('freshness stale')).toBeVisible();
    await expect(page.getByText('freshness.stale')).toBeVisible();
  });

  test('Core controls have accessible names and labels',async({page})=>{
    await page.goto('/protect/');
    await expect(page.getByLabel('模拟保障金额（USDC）')).toBeVisible();
    await expect(page.getByLabel('期限')).toBeVisible();
    const unnamedButtons=await page.locator('button').evaluateAll(buttons=>buttons.filter(button=>!(button.textContent||'').trim()&&!button.getAttribute('aria-label')).length);
    expect(unnamedButtons).toBe(0);
    await page.goto('/console/');
    const unnamedLinks=await page.locator('a').evaluateAll(links=>links.filter(link=>!(link.textContent||'').trim()&&!link.getAttribute('aria-label')).length);
    expect(unnamedLinks).toBe(0);
    await expect(page.locator('h1')).toHaveCount(1);
  });
});
