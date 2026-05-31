const { Dujiangyan } = require('../models/Dujiangyan');
const { WaterEngineering } = require('../models/framework/WaterEngineering');
const GeometryDiversion = require('../models/framework/GeometryDiversion');
const Hydraulics = require('../models/framework/Hydraulics');
const Sediment = require('../models/framework/Sediment');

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
    
    return this.failed === 0;
  }
}

function runFrameworkTests() {
  console.log('\n' + '═'.repeat(60));
  console.log('🏗️  水利工程框架重构验证测试');
  console.log('═'.repeat(60));
  
  const runner = new TestRunner();
  const project = new Dujiangyan();
  
  console.log('\n📦 测试1: 框架架构验证');
  console.log('-'.repeat(40));
  
  runner.assert(
    project instanceof WaterEngineering,
    'Dujiangyan 继承自 WaterEngineering',
    'true',
    project instanceof WaterEngineering
  );
  
  runner.assert(
    project.getComponent('geometry') instanceof GeometryDiversion,
    '包含 GeometryDiversion 组件',
    'true',
    project.getComponent('geometry') instanceof GeometryDiversion
  );
  
  runner.assert(
    project.getComponent('hydraulics') instanceof Hydraulics,
    '包含 Hydraulics 组件',
    'true',
    project.getComponent('hydraulics') instanceof Hydraulics
  );
  
  runner.assert(
    project.getComponent('sediment') instanceof Sediment,
    '包含 Sediment 组件',
    'true',
    project.getComponent('sediment') instanceof Sediment
  );
  
  console.log('\n📐 测试2: 几何分流模块功能');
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
  
  const baseResult = project.calculate(baseState);
  
  runner.assert(
    baseResult.hasOwnProperty('diversionRatio'),
    '计算结果包含 diversionRatio',
    '存在',
    baseResult.hasOwnProperty('diversionRatio') ? '存在' : '缺失'
  );
  
  runner.assert(
    baseResult.hasOwnProperty('geometryAdjustment'),
    '计算结果包含 geometryAdjustment',
    '存在',
    baseResult.hasOwnProperty('geometryAdjustment') ? '存在' : '缺失'
  );
  
  runner.assert(
    baseResult.hasOwnProperty('widthEffect'),
    '计算结果包含 widthEffect',
    '存在',
    baseResult.hasOwnProperty('widthEffect') ? '存在' : '缺失'
  );
  
  runner.assert(
    baseResult.hasOwnProperty('positionEffect'),
    '计算结果包含 positionEffect',
    '存在',
    baseResult.hasOwnProperty('positionEffect') ? '存在' : '缺失'
  );
  
  runner.assert(
    baseResult.hasOwnProperty('angleEffect'),
    '计算结果包含 angleEffect',
    '存在',
    baseResult.hasOwnProperty('angleEffect') ? '存在' : '缺失'
  );
  
  console.log('\n  2.1 鱼嘴宽度影响');
  const narrowResult = project.calculate({...baseState, fishMouthWidth: 15});
  const wideResult = project.calculate({...baseState, fishMouthWidth: 50});
  
  runner.assert(
    wideResult.diversionRatio > narrowResult.diversionRatio,
    '宽鱼嘴外江比例 > 窄鱼嘴外江比例',
    `> ${narrowResult.diversionRatio}`,
    wideResult.diversionRatio
  );
  
  console.log('\n  2.2 鱼嘴位置影响');
  const leftResult = project.calculate({...baseState, fishMouthPosition: 0.2});
  const rightResult = project.calculate({...baseState, fishMouthPosition: 0.8});
  
  runner.assert(
    rightResult.diversionRatio > leftResult.diversionRatio,
    '鱼嘴靠右外江比例 > 鱼嘴靠左外江比例',
    `> ${leftResult.diversionRatio}`,
    rightResult.diversionRatio
  );
  
  console.log('\n  2.3 鱼嘴角度影响');
  const smallAngleResult = project.calculate({...baseState, fishMouthAngle: 5});
  const largeAngleResult = project.calculate({...baseState, fishMouthAngle: 30});
  
  runner.assert(
    largeAngleResult.diversionRatio > smallAngleResult.diversionRatio,
    '大鱼嘴角外江比例 > 小鱼嘴角外江比例',
    `> ${smallAngleResult.diversionRatio}`,
    largeAngleResult.diversionRatio
  );
  
  console.log('\n🌊 测试3: 水力学模块功能');
  console.log('-'.repeat(40));
  
  runner.assert(
    baseResult.hasOwnProperty('outerFlow') && baseResult.outerFlow > 0,
    '外江流量 > 0',
    '> 0',
    baseResult.outerFlow
  );
  
  runner.assert(
    baseResult.hasOwnProperty('innerFlow') && baseResult.innerFlow > 0,
    '内江流量 > 0',
    '> 0',
    baseResult.innerFlow
  );
  
  runner.assert(
    Math.abs(baseResult.outerFlow + baseResult.innerFlow - baseResult.inflow) < baseResult.inflow * 0.1,
    '内外江流量之和 ≈ 总流量',
    `≈ ${baseResult.inflow}`,
    baseResult.outerFlow + baseResult.innerFlow
  );
  
  runner.assert(
    baseResult.hasOwnProperty('velocity') && baseResult.velocity > 0,
    '流速 > 0',
    '> 0',
    baseResult.velocity
  );
  
  console.log('\n🏜️  测试4: 泥沙模块功能');
  console.log('-'.repeat(40));
  
  runner.assert(
    baseResult.hasOwnProperty('sedimentLoad') && baseResult.sedimentLoad > 0,
    '泥沙负荷 > 0',
    '> 0',
    baseResult.sedimentLoad
  );
  
  runner.assert(
    baseResult.hasOwnProperty('sedimentCapacity'),
    '包含挟沙力参数',
    '存在',
    baseResult.hasOwnProperty('sedimentCapacity') ? '存在' : '缺失'
  );
  
  runner.assert(
    baseResult.hasOwnProperty('sedimentDeposited') && baseResult.sedimentDeposited >= 0,
    '淤积量 ≥ 0',
    '≥ 0',
    baseResult.sedimentDeposited
  );
  
  runner.assert(
    baseResult.hasOwnProperty('sedimentFlushed') && baseResult.sedimentFlushed >= 0,
    '排沙量 ≥ 0',
    '≥ 0',
    baseResult.sedimentFlushed
  );
  
  runner.assert(
    baseResult.hasOwnProperty('netSediment'),
    '包含净泥沙量',
    '存在',
    baseResult.hasOwnProperty('netSediment') ? '存在' : '缺失'
  );
  
  console.log('\n  4.1 高水位排沙验证');
  const floodResult = project.calculate({
    ...baseState,
    waterLevel: 7,
    weirHeight: 3,
    sedimentConcentration: 1.5
  });
  
  const lowWaterResult = project.calculate({
    ...baseState,
    waterLevel: 3.2,
    weirHeight: 3,
    sedimentConcentration: 1.5
  });
  
  runner.assert(
    floodResult.sedimentFlushed > lowWaterResult.sedimentFlushed,
    '高水位排沙量 > 低水位排沙量',
    `> ${lowWaterResult.sedimentFlushed}`,
    floodResult.sedimentFlushed
  );
  
  console.log('\n📊 测试5: 分析报告功能');
  console.log('-'.repeat(40));
  
  const report = project.getFullReport();
  
  runner.assert(
    report.hasOwnProperty('metadata'),
    '报告包含 metadata',
    '存在',
    report.hasOwnProperty('metadata') ? '存在' : '缺失'
  );
  
  runner.assert(
    report.hasOwnProperty('diversion'),
    '报告包含 diversion 分析',
    '存在',
    report.hasOwnProperty('diversion') ? '存在' : '缺失'
  );
  
  runner.assert(
    report.hasOwnProperty('flow'),
    '报告包含 flow 分析',
    '存在',
    report.hasOwnProperty('flow') ? '存在' : '缺失'
  );
  
  runner.assert(
    report.hasOwnProperty('sediment'),
    '报告包含 sediment 分析',
    '存在',
    report.hasOwnProperty('sediment') ? '存在' : '缺失'
  );
  
  runner.assert(
    report.diversion.hasOwnProperty('widthEffect'),
    '分流分析包含宽度效应',
    '存在',
    report.diversion.hasOwnProperty('widthEffect') ? '存在' : '缺失'
  );
  
  runner.assert(
    report.sediment.hasOwnProperty('net'),
    '泥沙分析包含净泥沙',
    '存在',
    report.sediment.hasOwnProperty('net') ? '存在' : '缺失'
  );
  
  console.log('\n🔗 测试6: 组件间数据流转');
  console.log('-'.repeat(40));
  
  const diversionAnalysis = project.getDiversionAnalysis();
  const flowAnalysis = project.getFlowAnalysis();
  const sedimentAnalysis = project.getSedimentAnalysis();
  
  runner.assert(
    diversionAnalysis !== null && typeof diversionAnalysis === 'object',
    'getDiversionAnalysis 返回对象',
    'object',
    typeof diversionAnalysis
  );
  
  runner.assert(
    flowAnalysis !== null && typeof flowAnalysis === 'object',
    'getFlowAnalysis 返回对象',
    'object',
    typeof flowAnalysis
  );
  
  runner.assert(
    sedimentAnalysis !== null && typeof sedimentAnalysis === 'object',
    'getSedimentAnalysis 返回对象',
    'object',
    typeof sedimentAnalysis
  );
  
  runner.assert(
    diversionAnalysis.finalRatio === baseResult.diversionRatio,
    '分析数据与计算结果一致',
    baseResult.diversionRatio,
    diversionAnalysis.finalRatio
  );
  
  console.log('\n💾 测试7: 几何分流比存储字段');
  console.log('-'.repeat(40));
  
  const storedFields = [
    'geometryAdjustment', 'baseGeometryRatio',
    'widthEffect', 'positionEffect', 'angleEffect',
    'netSediment', 'flushThreshold'
  ];
  
  storedFields.forEach(field => {
    runner.assert(
      baseResult.hasOwnProperty(field),
      `存储字段 ${field} 存在`,
      '存在',
      baseResult.hasOwnProperty(field) ? '存在' : '缺失'
    );
  });
  
  console.log('\n' + '═'.repeat(60));
  console.log('🏗️  水利工程框架 - 功能验证测试');
  console.log('═'.repeat(60));
  
  console.log('\n📐 测试8: 鱼嘴曲率变化对分流比的影响');
  console.log('-'.repeat(40));
  
  console.log('\n  8.1 鱼嘴宽度变化影响');
  runner.assert(
    narrowResult.diversionRatio !== baseResult.diversionRatio,
    '窄鱼嘴(15m)分流比 ≠ 基准分流比',
    `≠ ${baseResult.diversionRatio}`,
    narrowResult.diversionRatio
  );
  
  runner.assert(
    wideResult.diversionRatio !== baseResult.diversionRatio,
    '宽鱼嘴(50m)分流比 ≠ 基准分流比',
    `≠ ${baseResult.diversionRatio}`,
    wideResult.diversionRatio
  );
  
  console.log('\n  8.2 鱼嘴位置变化影响');
  runner.assert(
    leftResult.diversionRatio !== baseResult.diversionRatio,
    '鱼嘴靠左(0.2)分流比 ≠ 基准分流比',
    `≠ ${baseResult.diversionRatio}`,
    leftResult.diversionRatio
  );
  
  runner.assert(
    rightResult.diversionRatio !== baseResult.diversionRatio,
    '鱼嘴靠右(0.8)分流比 ≠ 基准分流比',
    `≠ ${baseResult.diversionRatio}`,
    rightResult.diversionRatio
  );
  
  console.log('\n  8.3 鱼嘴角度变化影响');
  runner.assert(
    smallAngleResult.diversionRatio !== baseResult.diversionRatio,
    '小鱼嘴角(5°)分流比 ≠ 基准分流比',
    `≠ ${baseResult.diversionRatio}`,
    smallAngleResult.diversionRatio
  );
  
  runner.assert(
    largeAngleResult.diversionRatio !== baseResult.diversionRatio,
    '大鱼嘴角(30°)分流比 ≠ 基准分流比',
    `≠ ${baseResult.diversionRatio}`,
    largeAngleResult.diversionRatio
  );
  
  console.log('\n🌊 测试9: 水位上升对飞沙堰排沙的影响');
  console.log('-'.repeat(40));
  
  runner.assert(
    floodResult.weirSubmergence > lowWaterResult.weirSubmergence,
    '水位7m堰顶淹没深度 > 水位3.2m',
    `> ${lowWaterResult.weirSubmergence}`,
    floodResult.weirSubmergence
  );
  
  runner.assert(
    floodResult.sedimentFlushed > lowWaterResult.sedimentFlushed,
    '水位7m排沙量 > 水位3.2m排沙量',
    `> ${lowWaterResult.sedimentFlushed}`,
    floodResult.sedimentFlushed
  );
  
  const netHigh = floodResult.sedimentDeposited - floodResult.sedimentFlushed;
  const netLow = lowWaterResult.sedimentDeposited - lowWaterResult.sedimentFlushed;
  
  runner.assert(
    netLow > netHigh,
    '低水位净淤积 > 高水位净淤积',
    `> ${netHigh}`,
    netLow
  );
  
  console.log('\n💾 测试10: 后端水文数据分流比验证');
  console.log('-'.repeat(40));
  
  runner.assert(
    baseResult.diversionRatio >= 0.2 && baseResult.diversionRatio <= 0.9,
    '分流比在合理范围 [0.2, 0.9]',
    '[0.2, 0.9]',
    baseResult.diversionRatio
  );
  
  const calculatedRatio = baseResult.outerFlow / (baseResult.outerFlow + baseResult.innerFlow);
  runner.assert(
    Math.abs(calculatedRatio - baseResult.diversionRatio) < 0.01,
    '分流比 = 外江流量 / 总流量',
    baseResult.diversionRatio,
    calculatedRatio
  );
  
  runner.assert(
    baseResult.velocity > 0,
    '流速 > 0',
    '> 0',
    baseResult.velocity
  );
  
  runner.assert(
    baseResult.sedimentLoad > 0,
    '泥沙负荷 > 0',
    '> 0',
    baseResult.sedimentLoad
  );
  
  const allPassed = runner.printSummary();
  
  console.log('\n' + '═'.repeat(60));
  if (allPassed) {
    console.log('🎉 水利工程框架重构验证通过!');
  } else {
    console.log(`⚠️  ${runner.failed} 个测试失败`);
  }
  console.log('═'.repeat(60));
  
  return allPassed;
}

if (require.main === module) {
  const success = runFrameworkTests();
  process.exit(success ? 0 : 1);
}

module.exports = { runFrameworkTests };
