import { expect, test } from '@playwright/test';
import type { Locator } from '@playwright/test';
import { diagramSvg, renderGraph } from '../../../helpers/util.js';

const diagram = `ishikawa-beta
    Intermittent photo blur
    - Equipment vibrations at full zoom<br />Second line of the category
        Image stabilisation unexpectedly turns off<br />Check lens controls
            - Worn contacts interrupt stabilisation
                Oxidation after exposure to moisture
            The lens moves during the exposure
        Tripod mounting plate loosens after repeated adjustments
    - Long exposure with moving subjects<br />Indoors
        Shutter stays open long after the camera moves
            Subject moves toward the camera
            The operator changes grip
        The camera moves while reviewing the last photo
    Lighting varies across the exposure
        Reflections move across the surface
        Timing depends on the mains supply frequency
    Weather changes
    Another category without subcauses
`;

const labelGeometry = (svg: Locator) =>
  svg.evaluate((element: SVGSVGElement) => {
    const diagramMatrix = element.getScreenCTM()!.inverse();
    const labels = element.querySelectorAll<SVGGraphicsElement>(
      '.ishikawa-head-group, .ishikawa-label-group, .ishikawa-sub-group > text, .ishikawa-sub-group > .ishikawa-eliminated-label'
    );
    const boxes = Array.from(labels, (label) => {
      const shape = label.querySelector('.ishikawa-head, .ishikawa-label-box');
      const matrix = diagramMatrix.multiply(label.getScreenCTM()!);
      const { x, y, width, height } = label.getBBox();
      const start = new DOMPoint(x, y).matrixTransform(matrix);
      const end = new DOMPoint(x + width, y + height).matrixTransform(matrix);
      const outline = shape ? 1 : 0;
      return {
        left: start.x - outline,
        right: end.x + outline,
        top: start.y - outline,
        bottom: end.y + outline,
        text: label.textContent,
      };
    });
    let minGap = Infinity;
    let nearest = '';
    for (const [index, first] of boxes.entries()) {
      for (const second of boxes.slice(index + 1)) {
        const gap = Math.max(
          second.left - first.right,
          first.left - second.right,
          second.top - first.bottom,
          first.top - second.bottom
        );
        if (gap < minGap) {
          minGap = gap;
          nearest = `${first.text} / ${second.text}`;
        }
      }
    }
    const { width, height } = element.viewBox.baseVal;
    return { count: boxes.length, minGap, nearest, width, height };
  });

for (const look of ['classic', 'handDrawn'] as const) {
  test(`dense labels clear adjacent labels in the ${look} look`, async ({ page }, testInfo) => {
    await renderGraph(page, testInfo, diagram, {
      look,
      screenshot: false,
      themeVariables: { fontSize: '24px' },
    });
    const svg = diagramSvg(page);
    const { count, minGap, nearest, width, height } = await labelGeometry(svg);
    expect(count).toBe(17);
    expect(minGap, nearest).toBeGreaterThanOrEqual(7.95);
    expect(Number.isFinite(width) && width > 0).toBe(true);
    expect(Number.isFinite(height) && height > 0).toBe(true);
    await expect(svg.locator('.ishikawa-label.align').first()).toHaveCSS('font-size', '24px');
    await expect(svg.getByText('controls', { exact: true })).toHaveCount(1);
    await expect(svg.locator('.ishikawa-elimination-symbol')).toHaveCount(3);
  });
}

test('the spine and nested classic branches remain attached', async ({ page }, testInfo) => {
  await renderGraph(page, testInfo, diagram, { screenshot: false });
  const svg = diagramSvg(page);
  const attached = await svg.evaluate((element: SVGSVGElement) => {
    const diagramMatrix = element.getScreenCTM()!.inverse();
    const ends = (line: SVGLineElement) => {
      const matrix = diagramMatrix.multiply(line.getScreenCTM()!);
      return [
        new DOMPoint(line.x1.baseVal.value, line.y1.baseVal.value).matrixTransform(matrix),
        new DOMPoint(line.x2.baseVal.value, line.y2.baseVal.value).matrixTransform(matrix),
      ];
    };
    const onSegment = (point: DOMPoint, [start, end]: DOMPoint[]) => {
      const dx = end.x - start.x;
      const dy = end.y - start.y;
      const t = ((point.x - start.x) * dx + (point.y - start.y) * dy) / (dx * dx + dy * dy);
      return (
        t >= -0.001 &&
        t <= 1.001 &&
        Math.hypot(point.x - start.x - t * dx, point.y - start.y - t * dy) < 0.01
      );
    };
    const spine = ends(element.querySelector<SVGLineElement>('line.ishikawa-spine')!);
    return Array.from(element.querySelectorAll('.ishikawa-pair'), (pair) => {
      const branches = [...pair.querySelectorAll<SVGLineElement>('line.ishikawa-branch')];
      const subBranches = [...pair.querySelectorAll<SVGLineElement>('line.ishikawa-sub-branch')];
      const boxes = [...pair.querySelectorAll<SVGRectElement>('rect.ishikawa-label-box')];
      const categoriesAttached = branches.every((line) => {
        const [start, end] = ends(line);
        return (
          onSegment(start, spine) &&
          boxes.some((box) => {
            const matrix = diagramMatrix.multiply(box.getScreenCTM()!);
            const bounds = box.getBBox();
            const boxEdge = new DOMPoint(
              bounds.x + bounds.width / 2,
              end.y < start.y ? bounds.y + bounds.height : bounds.y
            ).matrixTransform(matrix);
            return Math.hypot(end.x - boxEdge.x, end.y - boxEdge.y) < 0.01;
          })
        );
      });
      const subBranchesAttached = subBranches.every((line, index) =>
        [...branches, ...subBranches.slice(0, index)].some((parent) =>
          onSegment(ends(line)[0], ends(parent))
        )
      );
      return categoriesAttached && subBranchesAttached;
    });
  });
  expect(attached).toEqual([true, true, true]);
});

test('frontmatter adjusts clearance even when the SVG scales to fit', async ({
  page,
}, testInfo) => {
  await page.setViewportSize({ width: 500, height: 900 });
  const measure = async (value?: string) => {
    const source = `---\nconfig:\n  ishikawa:\n    useMaxWidth: true\n${value === undefined ? '' : `    labelSpacing: ${value}\n`}---\n${diagram}`;
    await renderGraph(page, testInfo, source, { screenshot: false });
    const svg = diagramSvg(page);
    expect(await svg.evaluate((element: SVGSVGElement) => element.getScreenCTM()!.a)).toBeLessThan(
      1
    );
    return labelGeometry(svg);
  };
  const baseline = await measure();
  const wider = await measure('30.5');
  expect(wider.count).toBe(baseline.count);
  expect(wider.minGap, wider.nearest).toBeGreaterThanOrEqual(30.45);
  expect(wider.minGap).toBeGreaterThan(baseline.minGap);
  const zero = await measure('0');
  expect(zero.minGap, zero.nearest).toBeGreaterThanOrEqual(-0.05);
  expect(zero.minGap).toBeLessThan(baseline.minGap);
  for (const invalid of ['-2', '1.0e+308', '"60"']) {
    expect(await measure(invalid)).toEqual(baseline);
  }
});

test('an effect can render without causes', async ({ page }, testInfo) => {
  await renderGraph(page, testInfo, 'ishikawa\nPhoto blur', { screenshot: false });
  await expect(diagramSvg(page).locator('.ishikawa-head-label')).toHaveText('Photo blur');
  await expect(diagramSvg(page).locator('.ishikawa-branch')).toHaveCount(0);
});
