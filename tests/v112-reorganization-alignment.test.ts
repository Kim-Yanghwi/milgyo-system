import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { formatDepartmentDisplay, normalizeDepartmentValue, resolveDepartmentHeadTitle, normalizePositionValue } from '../functions/_shared/helpers';

const read = (path: string) => readFileSync(path, 'utf8');
const NEW_GENERAL_AFFAIRS = ['포교부', '교육부', '비서실'];
const COMMITTEES = ['법규심의위원회', '윤리심의위원회', '승적심사위원회', '소청심사위원회', '선거관리위원회', '공적심사위원회', '승려복지위원회'];

test('총무원 하위 부서와 위원회가 모든 부서 트리에 등록된다', () => {
  const views = [
    'src/pages/index.astro',
    'src/pages/accounting.astro',
    'src/pages/accounting-operations.astro',
    'src/pages/accounting-special.astro',
    'functions/api/accounting-compliance/query.ts',
  ];
  for (const path of views) {
    const s = read(path);
    for (const name of [...NEW_GENERAL_AFFAIRS, ...COMMITTEES, '중앙종회', '원로자문회의']) {
      assert.ok(s.includes(`'${name}'`), `${path}: ${name}`);
    }
  }
});

test('교육부는 더 이상 교무부로 변환되지 않고 부서장 직함이 매핑된다', () => {
  assert.equal(normalizeDepartmentValue('총무원 - 교육부'), '총무원 - 교육부');
  assert.equal(normalizePositionValue('교육부장'), '교육부장');
  assert.equal(resolveDepartmentHeadTitle('총무원 - 교육부'), '교육부장');
  assert.equal(resolveDepartmentHeadTitle('총무원 - 포교부'), '포교부장');
  assert.equal(resolveDepartmentHeadTitle('총무원 - 비서실'), '비서실장');
  assert.equal(resolveDepartmentHeadTitle('총무원 - 교무부'), '교무부장');
  assert.equal(formatDepartmentDisplay('총무원 - 포교부'), '총무원(포교부)');
});

test('새 서식 템플릿이 등록되고 구 별지 번호 인용이 남지 않는다', () => {
  const src = read('functions/_shared/helpers.ts');
  for (const id of ['TPL-AWARD-RECOMMEND', 'TPL-WELFARE-APPLY', 'TPL-CONFLICT-REPORT', 'TPL-INVITATION-APPLY']) {
    assert.ok(src.includes(`id: '${id}'`), id);
  }
  const stale = /(안전관리 및 보험가입 규정|승려·법사·포교사 교육규정|법회·의례·수행 운영규정|윤리강령 및 징계규정) 별지/;
  assert.doesNotMatch(src, stale);
});

test('승적증명서 발급명의에 총무원장이 추가되어도 이사장 명의는 유지된다', () => {
  const action = read('functions/api/monastic-certificates/action.ts');
  for (const title of ['이사장', '이사장 직무대리', '총무원장', '총무원장 직무대리']) assert.ok(action.includes(`'${title}'`), title);
});
