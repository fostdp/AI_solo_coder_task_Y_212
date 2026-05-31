const hydraulicsModel = require('../models/hydraulics');

class TestRunner {
  constructor() {
    this.passed = 0;
    this.failed = 0;
    this.failures = [];
    this.assertions = [];
  }

  assert(condition, testName, expected, actual, message = '') {
    const assertion = {
      name: testName,
      passed: condition,
      expected,
      actual,
      message
    };
    this.assertions.push(assertion);
    
    if (condition) {
      this.passed++;
      console.log(`  ✅ ${testName}`);
    } else {
      this.failed++;
      this.failures.push(assertion);
      console.log(`  ❌ ${testName}`);
      console.log(`     期望: ${expected}`);
      console.log(`     实际: ${actual}`);
      if (message) console.log(`     ${message}`);
    }
  }

  assertNotEqual(actual, notExpected, testName, message = '') {
    const condition = actual !== notExpected;
    this.assert(condition, testName, `≠ ${notExpected}`, actual, message);
  }

  assertGreaterThan(actual, threshold, testName, message = '') {
    const condition = actual > threshold;
    this.assert(condition, testName, `> ${threshold}`, actual, message);
  }

  assertRange(actual, min, max, testName, message = '') {
    const condition = actual >= min && actual <= max;
    this.assert(condition, testName, `[${min}, ${max}]`, actual, message);
  }

  assertHasProperty(obj, prop, testName) {
    const condition = obj.hasOwnProperty(prop);
    this.assert(condition, testName, `存在属性 ${prop}`, condition ? '存在' : '缺失', '');
  }

  printSummary() {
    console.log('\n' + '='.repeat(60));
    console.log('📊 测试汇总');
    console.log('='.repeat(60));
    console.log(`  总计: ${this.passed + this.failed}`);
    console.log(`  通过: ${this.passed} ✅`);
    console.log(`  失败: ${this.failed} ❌`);
    console.log(`  通过率: ${((this.passed / (this.passed + this.failed)) * 100).toFixed(1)}%`);
    
    if (this.failures.length > 0) {
      console.log('\n' + '='.repeat(60));
      console.log('❌ 失败用例明细');
      console.log('='.repeat(60));
      this.failures.forEach((f, i) => {
        console.log(`\n  [${i + 1}] ${f.name}`);
        console.log(`      期望: ${f.expected}`);
        console.log(`      实际: ${f.actual}`);
        if (f.message) console.log(`      说明: ${f.message}`);
      });
    }
    
    console.log('\n' + '='.repeat(60));
    console.log('📝 完整断言列表');
    console.log('='.repeat(60));
    this.assertions.forEach((a, i) => {
      const status = a.passed ? '✅' : '❌';
      console.log(`  ${status} [${i + 1}] ${a.name}`);
    });
    
    return this.failed === 0;
  }
}

function runTests() {
  console.log('\n' + '═'.repeat(60));
  console.log('🧪 都江堰水利工程模拟 - 功能验证测试');
  console.log('═'.repeat(60));
  
  const runner = new TestRunner();
  
  console.log('\n📐 测试1: 鱼嘴曲率变化对分流比的影响');
  console.log('-'.repeat(40));
  
  const baseState = {
    waterLevel: 8,
    weirHeight: 7,
    inflow: 800,
    sedimentConcentration: 0.8,
    fishMouthWidth: 30,
    fishMouthPosition: 0.5,
    fishMouthAngle: 15
  };
  
  const baseResult = hydraulicsModel.calculate(baseState);
  
  console.log('\n  1.1 鱼嘴宽度变化影响');
  const narrowResult = hydraulicsModel.calculate({...baseState, fishMouthWidth: 15});
  const wideResult = hydraulicsModel.calculate({...baseState, fishMouthWidth: 50});
  
  runner.assertNotEqual(
    narrowResult.diversionRatio,
    baseResult.diversionRatio,
    '窄鱼嘴(15m)分流比 ≠ 基准分流比',
    '鱼嘴宽度变化应影响分流'
  );
  
  runner.assertNotEqual(
    wideResult.diversionRatio,
    baseResult.diversionRatio,
    '宽鱼嘴(50m)分流比 ≠ 基准分流比',
    '鱼嘴宽度变化应影响分流'
  );
  
  runner.assertGreaterThan(
    wideResult.diversionRatio,
    narrowResult.diversionRatio,
    '宽鱼嘴外江比例 > 窄鱼嘴外江比例',
    '更宽的鱼嘴应增加外江分流'
  );
  
  console.log('\n  1.2 鱼嘴位置变化影响');
  const leftResult = hydraulicsModel.calculate({...baseState, fishMouthPosition: 0.2});
  const rightResult = hydraulicsModel.calculate({...baseState, fishMouthPosition: 0.8});
  
  runner.assertNotEqual(
    leftResult.diversionRatio,
    baseResult.diversionRatio,
    '鱼嘴靠左(0.2)分流比 ≠ 基准分流比',
    '鱼嘴位置变化应影响分流'
  );
  
  runner.assertNotEqual(
    rightResult.diversionRatio,
    baseResult.diversionRatio,
    '鱼嘴靠右(0.8)分流比 ≠ 基准分流比',
    '鱼嘴位置变化应影响分流'
  );
  
  runner.assertGreaterThan(
    rightResult.diversionRatio,
    leftResult.diversionRatio,
    '鱼嘴靠右外江比例 > 鱼嘴靠左外江比例',
    '鱼嘴靠右应增加外江分流'
  );
  
  console.log('\n  1.3 鱼嘴角度变化影响');
  const smallAngleResult = hydraulicsModel.calculate({...baseState, fishMouthAngle: 5});
  const largeAngleResult = hydraulicsModel.calculate({...baseState, fishMouthAngle: 30});
  
  runner.assertNotEqual(
    smallAngleResult.diversionRatio,
    baseResult.diversionRatio,
    '小鱼嘴角(5°)分流比 ≠ 基准分流比',
    '鱼嘴角度变化应影响分流'
  );
  
  runner.assertNotEqual(
    largeAngleResult.diversionRatio,
    baseResult.diversionRatio,
    '大鱼嘴角(30°)分流比 ≠ 基准分流比',
    '鱼嘴角度变化应影响分流'
  );
  
  runner.assertGreaterThan(
    largeAngleResult.diversionRatio,
    smallAngleResult.diversionRatio,
    '大鱼嘴角外江比例 > 小鱼嘴角外江比例',
    '更大角度应增加外江分流'
  );
  
  console.log('\n  1.4 内外江流量响应');
  runner.assertGreaterThan(
    Math.abs(wideResult.outerFlow - narrowResult.outerFlow),
    0,
    '内外江流量绝对值变化 > 0',
    '几何变化应导致实际流量变化'
  );
  
  runner.assertRange(
    wideResult.outerFlow + wideResult.innerFlow,
    baseResult.inflow * 0.95,
    baseResult.inflow * 1.05,
    '内外江流量之和 ≈ 总流量',
    '流量守恒检查'
  );
  
  console.log('\n🌊 测试2: 水位上升对飞沙堰排沙的影响');
  console.log('-'.repeat(40));
  
  const floodBase = {
    weirHeight: 3,
    inflow: 1500,
    sedimentConcentration: 1.5,
    fishMouthWidth: 30,
    fishMouthPosition: 0.5,
    fishMouthAngle: 15
  };
  
  console.log('\n  2.1 水位3.2m时排沙量(刚过堰顶,接近阈值)');
  const lowWaterResult = hydraulicsModel.calculate({...floodBase, waterLevel: 3.2});
  
  console.log('\n  2.2 水位7m时排沙量(高水位)');
  const highWaterResult = hydraulicsModel.calculate({...floodBase, waterLevel: 7});
  
  runner.assertGreaterThan(
    highWaterResult.weirSubmergence,
    lowWaterResult.weirSubmergence,
    '水位7m堰顶淹没深度 > 水位3.2m',
    '水位上升应增加堰顶水深'
  );
  
  runner.assertGreaterThan(
    highWaterResult.sedimentFlushed,
    lowWaterResult.sedimentFlushed,
    '水位7m排沙量 > 水位3.2m排沙量',
    '水位上升应增加飞沙堰排沙'
  );
  
  console.log('\n  2.3 排沙阈值验证');
  runner.assertGreaterThan(
    highWaterResult.sedimentFlushed / lowWaterResult.sedimentFlushed,
    1.2,
    '高水位排沙量 / 低水位排沙量 > 1.2',
    '高水位排沙效率应显著提高'
  );
  
  console.log('\n  2.4 淤积与排沙关系');
  const netSedimentHigh = highWaterResult.sedimentDeposited - highWaterResult.sedimentFlushed;
  const netSedimentLow = lowWaterResult.sedimentDeposited - lowWaterResult.sedimentFlushed;
  
  runner.assertGreaterThan(
    netSedimentLow,
    netSedimentHigh,
    '低水位净淤积 > 高水位净淤积',
    '高水位时排沙效果更显著'
  );
  
  console.log('\n  2.5 水位梯度验证');
  const levels = [3, 5, 7, 9, 11];
  let prevFlushed = 0;
  let monotonic = true;
  
  levels.forEach(level => {
    const result = hydraulicsModel.calculate({...floodBase, waterLevel: level});
    if (result.sedimentFlushed < prevFlushed * 0.9) {
      monotonic = false;
    }
    prevFlushed = result.sedimentFlushed;
  });
  
  runner.assert(
    monotonic,
    '水位上升排沙量总体呈增加趋势',
    '单调非递减',
    monotonic ? '满足' : '某段出现下降',
    '高水位应保持或增加排沙能力'
  );
  
  console.log('\n💾 测试3: 后端水文数据分流比验证');
  console.log('-'.repeat(40));
  
  const snapshotState = {
    waterLevel: 9,
    weirHeight: 7,
    inflow: 1200,
    sedimentConcentration: 1.2,
    fishMouthWidth: 35,
    fishMouthPosition: 0.55,
    fishMouthAngle: 20
  };
  
  const calcResult = hydraulicsModel.calculate(snapshotState);
  
  console.log('\n  3.1 分流比字段存在性');
  runner.assertHasProperty(
    calcResult,
    'diversionRatio',
    '计算结果包含 diversionRatio 字段'
  );
  
  runner.assertHasProperty(
    calcResult,
    'outerFlow',
    '计算结果包含 outerFlow 字段'
  );
  
  runner.assertHasProperty(
    calcResult,
    'innerFlow',
    '计算结果包含 innerFlow 字段'
  );
  
  console.log('\n  3.2 分流比数值有效性');
  runner.assertRange(
    calcResult.diversionRatio,
    0.2,
    0.9,
    '分流比在合理范围 [0.2, 0.9]',
    '工程实际约束'
  );
  
  runner.assertRange(
    calcResult.outerFlow / (calcResult.outerFlow + calcResult.innerFlow),
    calcResult.diversionRatio - 0.01,
    calcResult.diversionRatio + 0.01,
    '分流比 = 外江流量 / 总流量',
    '分流比定义验证'
  );
  
  console.log('\n  3.3 水文参数完整性');
  const requiredFields = [
    'velocity', 'innerVelocity', 'sedimentLoad', 'sedimentCapacity',
    'sedimentDeposited', 'sedimentFlushed', 'weirSubmergence',
    'fishMouthWidth', 'fishMouthPosition', 'fishMouthAngle',
    'baopingkouMaxFlow'
  ];
  
  requiredFields.forEach(field => {
    runner.assertHasProperty(calcResult, field, `包含 ${field} 字段`);
  });
  
  console.log('\n  3.4 数值有效性');
  runner.assertGreaterThan(
    calcResult.velocity,
    0,
    '流速 > 0'
  );
  
  runner.assertGreaterThan(
    calcResult.sedimentLoad,
    0,
    '泥沙负荷 > 0'
  );
  
  runner.assert(
    calcResult.sedimentDeposited >= 0 && calcResult.sedimentFlushed >= 0,
    '淤积和排沙量非负',
    '≥ 0',
    `淤积=${calcResult.sedimentDeposited}, 排沙=${calcResult.sedimentFlushed}`,
    '泥沙量不能为负'
  );
  
  console.log('\n  3.5 四六分水原则验证');
  const lowWaterCheck = hydraulicsModel.calculate({...baseState, waterLevel: 2.5});
  const highWaterCheck = hydraulicsModel.calculate({...baseState, waterLevel: 13});
  
  runner.assertRange(
    1 - lowWaterCheck.diversionRatio,
    0.5,
    0.7,
    '枯水期内江比例 50%-70%',
    '枯水期应保证灌溉用水'
  );
  
  runner.assertRange(
    highWaterCheck.diversionRatio,
    0.55,
    0.85,
    '丰水期外江比例 55%-85%',
    '丰水期应加强排洪'
  );
  
  console.log('\n' + '═'.repeat(60));
  console.log('🔬 边界条件验证');
  console.log('═'.repeat(60));
  
  console.log('\n  极端几何参数');
  const extremeNarrow = hydraulicsModel.calculate({...baseState, fishMouthWidth: 15, fishMouthAngle: 5, fishMouthPosition: 0.2});
  const extremeWide = hydraulicsModel.calculate({...baseState, fishMouthWidth: 50, fishMouthAngle: 30, fishMouthPosition: 0.8});
  
  runner.assertRange(
    extremeNarrow.diversionRatio,
    0.15,
    0.5,
    '极端窄小鱼嘴外江比例合理',
    '避免物理上不可能的分流'
  );
  
  runner.assertRange(
    extremeWide.diversionRatio,
    0.3,
    0.9,
    '极端宽大鱼嘴外江比例合理',
    '避免物理上不可能的分流'
  );
  
  const allPassed = runner.printSummary();
  
  console.log('\n' + '═'.repeat(60));
  if (allPassed) {
    console.log('🎉 所有测试通过!');
  } else {
    console.log(`⚠️  ${runner.failed} 个测试失败, 请查看失败明细`);
  }
  console.log('═'.repeat(60));
  
  return allPassed;
}

if (require.main === module) {
  const success = runTests();
  process.exit(success ? 0 : 1);
}

module.exports = { runTests, TestRunner };
