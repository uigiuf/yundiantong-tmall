import {
  AppState,
  DailyStoreMetric,
  OrderRecord,
  ProductItem,
  StoreItem,
  SystemSettings,
} from '../types';
import { formatDateTime, formatDateYMD, generateTmallOrderNo, getDaysAgoDate } from '../utils/format';

export const DEFAULT_STORES: StoreItem[] = [
  {
    id: 'st-qimu-flagship',
    name: '栖木家居官方旗舰店',
    platform: '天猫',
    category: '实木家具 / 客餐厅',
    wangwang: '栖木家居官方旗舰店:主账号',
    status: 'authorized',
    authExpireAt: '2027-08-18',
    lastSyncAt: '',
    commissionRate: 0.035,
    adRate: 0.078,
    color: '#2563EB',
  },
  {
    id: 'st-qimu-select',
    name: '栖木优选专营店',
    platform: '天猫',
    category: '灯饰照明 / 软装布艺',
    wangwang: '栖木优选专营店:运营',
    status: 'authorized',
    authExpireAt: '2027-06-30',
    lastSyncAt: '',
    commissionRate: 0.035,
    adRate: 0.072,
    color: '#0EA5E9',
  },
  {
    id: 'st-suxu-life',
    name: '素序生活天猫旗舰店',
    platform: '天猫',
    category: '餐厨器皿 / 居家日用',
    wangwang: '素序生活旗舰店:总管',
    status: 'authorized',
    authExpireAt: '2027-11-12',
    lastSyncAt: '',
    commissionRate: 0.04,
    adRate: 0.085,
    color: '#10B981',
  },
  {
    id: 'st-chengguang-3c',
    name: '橙光数码专卖店',
    platform: '天猫',
    category: '3C配件 / 桌面外设',
    wangwang: '橙光数码专卖店:客服主管',
    status: 'authorized',
    authExpireAt: '2027-04-25',
    lastSyncAt: '',
    commissionRate: 0.025,
    adRate: 0.064,
    color: '#F59E0B',
  },
  {
    id: 'st-shiguang-art',
    name: '拾光美学旗舰店',
    platform: '天猫',
    category: '香氛礼盒 / 家居美学',
    wangwang: '拾光美学旗舰店:店铺主管',
    status: 'authorized',
    authExpireAt: '2027-09-05',
    lastSyncAt: '',
    commissionRate: 0.045,
    adRate: 0.096,
    color: '#8B5CF6',
  },
];

export const DEFAULT_PRODUCTS: ProductItem[] = [
  {
    id: 'prd-01',
    skuCode: 'QM-DT-160W',
    name: '北美FAS级白橡木实木餐桌 1.6米原木色',
    spec: '160×80×75cm / 白橡木',
    category: '实木家具',
    storeId: 'st-qimu-flagship',
    price: 3280,
    cost: 1620,
    stock: 46,
    safetyStock: 20,
    sales30d: 184,
    status: 'on_sale',
    artType: 'table',
    warehouse: '华东嘉兴主仓',
    sharedPool: 18,
    allocations: [
      { storeId: 'st-qimu-flagship', allocated: 22 },
      { storeId: 'st-qimu-select', allocated: 6 },
    ],
  },
  {
    id: 'prd-02',
    skuCode: 'QM-CH-02B',
    name: '黑胡桃木温莎餐椅 人体工学靠背单椅',
    spec: '北美黑胡桃 / 真皮坐垫',
    category: '实木家具',
    storeId: 'st-qimu-flagship',
    price: 780,
    cost: 365,
    stock: 14,
    safetyStock: 30,
    sales30d: 412,
    status: 'on_sale',
    artType: 'chair',
    warehouse: '华东嘉兴主仓',
    sharedPool: 4,
    allocations: [
      { storeId: 'st-qimu-flagship', allocated: 7 },
      { storeId: 'st-qimu-select', allocated: 3 },
    ],
  },
  {
    id: 'prd-03',
    skuCode: 'QM-SF-220G',
    name: '意式极简科技布直排三人沙发 2.2米雾灰',
    spec: '220×95cm / 奶雾灰',
    category: '实木家具',
    storeId: 'st-qimu-flagship',
    price: 4590,
    cost: 2290,
    stock: 28,
    safetyStock: 15,
    sales30d: 96,
    status: 'on_sale',
    artType: 'sofa',
    warehouse: '华南佛山仓',
    sharedPool: 10,
    allocations: [
      { storeId: 'st-qimu-flagship', allocated: 14 },
      { storeId: 'st-qimu-select', allocated: 4 },
    ],
  },
  {
    id: 'prd-04',
    skuCode: 'QM-LP-08Y',
    name: '包豪斯中古风钓鱼落地灯 客厅护眼暖光',
    spec: '拉丝黄铜 / 亚克力灯罩',
    category: '灯饰照明',
    storeId: 'st-qimu-select',
    price: 568,
    cost: 235,
    stock: 112,
    safetyStock: 35,
    sales30d: 526,
    status: 'on_sale',
    artType: 'lamp',
    warehouse: '华南佛山仓',
    sharedPool: 40,
    allocations: [
      { storeId: 'st-qimu-select', allocated: 52 },
      { storeId: 'st-qimu-flagship', allocated: 20 },
    ],
  },
  {
    id: 'prd-05',
    skuCode: 'QM-LP-12M',
    name: '原木百褶卧室床头台灯 三档无极调光',
    spec: '胡桃木底座 / 暖白光',
    category: '灯饰照明',
    storeId: 'st-qimu-select',
    price: 239,
    cost: 96,
    stock: 19,
    safetyStock: 40,
    sales30d: 685,
    status: 'on_sale',
    artType: 'lamp',
    warehouse: '华南佛山仓',
    sharedPool: 5,
    allocations: [
      { storeId: 'st-qimu-select', allocated: 10 },
      { storeId: 'st-shiguang-art', allocated: 4 },
    ],
  },
  {
    id: 'prd-06',
    skuCode: 'QM-CH-19L',
    name: '法式复古藤编休闲躺椅 阳台单人沙发椅',
    spec: '印尼天然真藤 / 白蜡木',
    category: '软装布艺',
    storeId: 'st-qimu-select',
    price: 1290,
    cost: 610,
    stock: 64,
    safetyStock: 25,
    sales30d: 218,
    status: 'on_sale',
    artType: 'chair',
    warehouse: '华东嘉兴主仓',
    sharedPool: 22,
    allocations: [
      { storeId: 'st-qimu-select', allocated: 30 },
      { storeId: 'st-qimu-flagship', allocated: 12 },
    ],
  },
  {
    id: 'prd-07',
    skuCode: 'SX-TEA-01W',
    name: '黑胡桃木整木电木茶盘 家用排水功夫茶台',
    spec: '62×32cm / 含排水配件',
    category: '餐厨器皿',
    storeId: 'st-suxu-life',
    price: 498,
    cost: 205,
    stock: 86,
    safetyStock: 30,
    sales30d: 462,
    status: 'on_sale',
    artType: 'tea',
    warehouse: '华东嘉兴主仓',
    sharedPool: 32,
    allocations: [
      { storeId: 'st-suxu-life', allocated: 40 },
      { storeId: 'st-qimu-select', allocated: 14 },
    ],
  },
  {
    id: 'prd-08',
    skuCode: 'SX-POT-600',
    name: '304不锈钢控温手冲咖啡壶 600ml哑光黑',
    spec: '精准PID温控 / 细口鹅颈',
    category: '餐厨器皿',
    storeId: 'st-suxu-life',
    price: 369,
    cost: 158,
    stock: 11,
    safetyStock: 35,
    sales30d: 740,
    status: 'on_sale',
    artType: 'pot',
    warehouse: '华东嘉兴主仓',
    sharedPool: 3,
    allocations: [
      { storeId: 'st-suxu-life', allocated: 6 },
      { storeId: 'st-shiguang-art', allocated: 2 },
    ],
  },
  {
    id: 'prd-09',
    skuCode: 'SX-MUG-380',
    name: '景德镇手工窑变陶瓷马克杯 带盖滤网办公杯',
    spec: '380ml / 黛青釉',
    category: '餐厨器皿',
    storeId: 'st-suxu-life',
    price: 128,
    cost: 44,
    stock: 248,
    safetyStock: 60,
    sales30d: 1120,
    status: 'on_sale',
    artType: 'mug',
    warehouse: '华东嘉兴主仓',
    sharedPool: 98,
    allocations: [
      { storeId: 'st-suxu-life', allocated: 110 },
      { storeId: 'st-shiguang-art', allocated: 40 },
    ],
  },
  {
    id: 'prd-10',
    skuCode: 'SX-PLT-16S',
    name: '骨瓷轻奢餐具套装 16件礼盒装家用碗盘',
    spec: '4人食16件 / 鎏金边',
    category: '餐厨器皿',
    storeId: 'st-suxu-life',
    price: 429,
    cost: 178,
    stock: 74,
    safetyStock: 25,
    sales30d: 315,
    status: 'off_sale',
    artType: 'plate',
    warehouse: '华北廊坊仓',
    sharedPool: 24,
    allocations: [
      { storeId: 'st-suxu-life', allocated: 50 },
    ],
  },
  {
    id: 'prd-11',
    skuCode: 'CG-GAN-140W',
    name: '140W氮化镓四口桌面快充站 PD3.1数显版',
    spec: '3C1A / 赠240W编织线',
    category: '3C配件',
    storeId: 'st-chengguang-3c',
    price: 299,
    cost: 132,
    stock: 16,
    safetyStock: 50,
    sales30d: 1280,
    status: 'on_sale',
    artType: 'charger',
    warehouse: '华南佛山仓',
    sharedPool: 4,
    allocations: [
      { storeId: 'st-chengguang-3c', allocated: 12 },
    ],
  },
  {
    id: 'prd-12',
    skuCode: 'CG-KB-75PRO',
    name: '全铝CNC客制化三模机械键盘 75配列静音轴',
    spec: '阳极氧化银 / 热插拔',
    category: '桌面外设',
    storeId: 'st-chengguang-3c',
    price: 599,
    cost: 278,
    stock: 92,
    safetyStock: 30,
    sales30d: 645,
    status: 'on_sale',
    artType: 'keyboard',
    warehouse: '华南佛山仓',
    sharedPool: 30,
    allocations: [
      { storeId: 'st-chengguang-3c', allocated: 62 },
    ],
  },
  {
    id: 'prd-13',
    skuCode: 'CG-HUB-11P',
    name: '雷电4十一合一高速拓展坞 双4K60Hz千兆网口',
    spec: '深空灰铝合金 / 100W PD',
    category: '3C配件',
    storeId: 'st-chengguang-3c',
    price: 389,
    cost: 175,
    stock: 138,
    safetyStock: 40,
    sales30d: 518,
    status: 'on_sale',
    artType: 'hub',
    warehouse: '华北廊坊仓',
    sharedPool: 48,
    allocations: [
      { storeId: 'st-chengguang-3c', allocated: 90 },
    ],
  },
  {
    id: 'prd-14',
    skuCode: 'CG-ST-360A',
    name: '碳素钢360°旋转悬停笔记本电脑散热支架',
    spec: '13-17英寸通用 / 银灰',
    category: '桌面外设',
    storeId: 'st-chengguang-3c',
    price: 159,
    cost: 62,
    stock: 215,
    safetyStock: 50,
    sales30d: 910,
    status: 'on_sale',
    artType: 'stand',
    warehouse: '华北廊坊仓',
    sharedPool: 75,
    allocations: [
      { storeId: 'st-chengguang-3c', allocated: 140 },
    ],
  },
  {
    id: 'prd-15',
    skuCode: 'SG-CDL-220',
    name: '雪松乌木植物大豆蜡香薰蜡烛 220g礼盒装',
    spec: '燃烧约50小时 / 配灭烛罩',
    category: '香氛礼盒',
    storeId: 'st-shiguang-art',
    price: 218,
    cost: 76,
    stock: 9,
    safetyStock: 35,
    sales30d: 890,
    status: 'on_sale',
    artType: 'candle',
    warehouse: '华东嘉兴主仓',
    sharedPool: 2,
    allocations: [
      { storeId: 'st-shiguang-art', allocated: 5 },
      { storeId: 'st-suxu-life', allocated: 2 },
    ],
  },
  {
    id: 'prd-16',
    skuCode: 'SG-DFR-180',
    name: '无火藤条扩香室内香薰 180ml白茶佛手柑',
    spec: '天然精油 / 持久留香90天',
    category: '香氛礼盒',
    storeId: 'st-shiguang-art',
    price: 189,
    cost: 64,
    stock: 164,
    safetyStock: 40,
    sales30d: 720,
    status: 'on_sale',
    artType: 'diffuser',
    warehouse: '华东嘉兴主仓',
    sharedPool: 54,
    allocations: [
      { storeId: 'st-shiguang-art', allocated: 82 },
      { storeId: 'st-qimu-select', allocated: 28 },
    ],
  },
  {
    id: 'prd-17',
    skuCode: 'SG-SLK-22M',
    name: '6A级22姆米桑蚕丝双面真丝遮光眼罩礼盒',
    spec: '香槟金 / 可调节松紧带',
    category: '家居美学',
    storeId: 'st-shiguang-art',
    price: 268,
    cost: 98,
    stock: 118,
    safetyStock: 30,
    sales30d: 530,
    status: 'on_sale',
    artType: 'silk',
    warehouse: '华东嘉兴主仓',
    sharedPool: 38,
    allocations: [
      { storeId: 'st-shiguang-art', allocated: 80 },
    ],
  },
  {
    id: 'prd-18',
    skuCode: 'SG-VAS-28H',
    name: '手吹琉璃渐变色艺术花瓶 客厅玄关插花摆件',
    spec: '高28cm / 琥珀烟灰',
    category: '家居美学',
    storeId: 'st-shiguang-art',
    price: 348,
    cost: 132,
    stock: 52,
    safetyStock: 20,
    sales30d: 268,
    status: 'on_sale',
    artType: 'vase',
    warehouse: '华北廊坊仓',
    sharedPool: 16,
    allocations: [
      { storeId: 'st-shiguang-art', allocated: 24 },
      { storeId: 'st-qimu-select', allocated: 12 },
    ],
  },
];

export const DEFAULT_SETTINGS: SystemSettings = {
  companyName: '杭州栖木云商科技有限公司',
  creditCode: '91330106MA2K8R942X',
  defaultWarehouse: '华东嘉兴主仓',
  autoSyncInterval: '每 15 分钟自动拉取',
  lowStockThreshold: 30,
  autoAuditOrders: true,
  smsNotifyOnAlert: true,
};

function createDailyMetrics(): DailyStoreMetric[] {
  const weights: Record<string, { baseGmv: number; avgTicket: number; refundRatio: number; costRatio: number }> = {
    'st-qimu-flagship': { baseGmv: 64200, avgTicket: 1850, refundRatio: 0.032, costRatio: 0.49 },
    'st-qimu-select': { baseGmv: 35800, avgTicket: 540, refundRatio: 0.038, costRatio: 0.44 },
    'st-suxu-life': { baseGmv: 31600, avgTicket: 320, refundRatio: 0.029, costRatio: 0.42 },
    'st-chengguang-3c': { baseGmv: 34400, avgTicket: 360, refundRatio: 0.041, costRatio: 0.45 },
    'st-shiguang-art': { baseGmv: 22800, avgTicket: 245, refundRatio: 0.026, costRatio: 0.36 },
  };

  const metrics: DailyStoreMetric[] = [];
  // 固定确定性波动，保证图表曲线自然美观（含周末小高峰与大促波动）
  for (let daysAgo = 29; daysAgo >= 0; daysAgo--) {
    const d = getDaysAgoDate(daysAgo);
    const dateStr = formatDateYMD(d);
    const dayOfWeek = d.getDay();
    const weekendBoost = dayOfWeek === 0 || dayOfWeek === 6 ? 1.14 : 1.0;
    // 轻微上升趋势 + 平滑周期波动
    const trendFactor = 0.92 + ((29 - daysAgo) / 29) * 0.16;
    const wave = 1 + Math.sin(daysAgo * 0.65) * 0.07 + Math.cos(daysAgo * 1.1) * 0.04;
    // 12天前有个小活动节点
    const campaignBoost = daysAgo === 12 || daysAgo === 11 ? 1.24 : 1.0;

    for (const store of DEFAULT_STORES) {
      const cfg = weights[store.id];
      const storeNoise = 1 + Math.sin((daysAgo + store.id.length) * 1.7) * 0.06;
      const gmv = Math.round(cfg.baseGmv * weekendBoost * trendFactor * wave * campaignBoost * storeNoise);
      const orders = Math.max(12, Math.round(gmv / cfg.avgTicket));
      const refundAmount = Math.round(gmv * cfg.refundRatio * (0.85 + Math.abs(Math.sin(daysAgo + 2)) * 0.3));
      const cost = Math.round((gmv - refundAmount) * cfg.costRatio);

      metrics.push({
        date: dateStr,
        storeId: store.id,
        gmv,
        refundAmount,
        orders,
        cost,
      });
    }
  }
  return metrics;
}

const BUYER_POOL = [
  { nick: '林**晴', name: '林语晴', phone: '138****4921', addr: '浙江省杭州市西湖区文三西路218号紫金庭园4幢1202' },
  { nick: '陈**宇', name: '陈明宇', phone: '139****8310', addr: '上海市徐汇区虹桥路808号加华商务中心A座9楼' },
  { nick: '周**然', name: '周欣然', phone: '158****2045', addr: '广东省深圳市南山区科技园南区高新南七道12号' },
  { nick: '张**博', name: '张文博', phone: '186****6712', addr: '北京市朝阳区望京SOHO塔2B座1805室' },
  { nick: '吴**涵', name: '吴思涵', phone: '137****9543', addr: '江苏省苏州市工业园区星湖街328号创意产业园6栋' },
  { nick: '赵**泽', name: '赵嘉泽', phone: '135****1189', addr: '四川省成都市高新区天府大道北段1199号银泰城3栋' },
  { nick: '孙**瑶', name: '孙梦瑶', phone: '150****7734', addr: '江苏省南京市鼓楼区汉中路89号金鹰国际写字楼15层' },
  { nick: '李**航', name: '李子航', phone: '188****3306', addr: '广东省广州市天河区珠江新城华夏路28号富力盈信大厦' },
  { nick: '郑**雯', name: '郑晓雯', phone: '136****5098', addr: '湖北省武汉市武昌区中北路166号东湖国际2期7栋' },
  { nick: '王**轩', name: '王梓轩', phone: '159****6281', addr: '浙江省宁波市鄞州区天童北路933号和邦大厦B座' },
  { nick: '许**宁', name: '许婉宁', phone: '133****4190', addr: '福建省厦门市思明区鹭江道98号建设银行大厦21层' },
  { nick: '何**峰', name: '何俊峰', phone: '185****9027', addr: '重庆市渝北区金开大道西段106号互联网产业园8幢' },
  { nick: '沈**汐', name: '沈若汐', phone: '152****7415', addr: '浙江省杭州市滨江区江南大道3850号中南国际商城' },
  { nick: '郭**辰', name: '郭奕辰', phone: '131****2864', addr: '山东省青岛市市南区香港中路61号阳光大厦A座' },
  { nick: '马**琳', name: '马佳琳', phone: '189****5520', addr: '湖南省长沙市岳麓区梅溪湖路金茂广场南塔1104' },
];

function createInitialOrders(products: ProductItem[]): OrderRecord[] {
  const byId = new Map(products.map((p) => [p.id, p]));

  const specs: Array<{
    daysAgo: number;
    hoursOffset: number;
    status: OrderRecord['status'];
    buyerIdx: number;
    lines: Array<{ pid: string; qty: number }>;
    logistics?: string;
    tracking?: string;
    note?: string;
    afterSaleReason?: string;
  }> = [
    // 待发货（8笔，覆盖5家店铺，方便展示与批量发货）
    { daysAgo: 0, hoursOffset: 1, status: 'pending_shipment', buyerIdx: 0, lines: [{ pid: 'prd-01', qty: 1 }, { pid: 'prd-02', qty: 2 }], note: '周末家里有人，麻烦预约顺丰大件送货入户' },
    { daysAgo: 0, hoursOffset: 2, status: 'pending_shipment', buyerIdx: 1, lines: [{ pid: 'prd-11', qty: 2 }, { pid: 'prd-13', qty: 1 }], note: '急用，烦请今日发出' },
    { daysAgo: 0, hoursOffset: 3, status: 'pending_shipment', buyerIdx: 2, lines: [{ pid: 'prd-08', qty: 1 }, { pid: 'prd-09', qty: 2 }] },
    { daysAgo: 0, hoursOffset: 4, status: 'pending_shipment', buyerIdx: 3, lines: [{ pid: 'prd-15', qty: 2 }, { pid: 'prd-16', qty: 1 }], note: '送朋友乔迁礼物，需要手提礼袋' },
    { daysAgo: 0, hoursOffset: 5, status: 'pending_shipment', buyerIdx: 4, lines: [{ pid: 'prd-04', qty: 1 }, { pid: 'prd-05', qty: 2 }] },
    { daysAgo: 0, hoursOffset: 6, status: 'pending_shipment', buyerIdx: 5, lines: [{ pid: 'prd-12', qty: 1 }, { pid: 'prd-14', qty: 1 }] },
    { daysAgo: 1, hoursOffset: 2, status: 'pending_shipment', buyerIdx: 6, lines: [{ pid: 'prd-03', qty: 1 }], note: '请加厚木架包装' },
    { daysAgo: 1, hoursOffset: 5, status: 'pending_shipment', buyerIdx: 7, lines: [{ pid: 'prd-07', qty: 1 }] },

    // 退款/售后中（4笔，方便演示同意退款/拒绝退款闭环）
    { daysAgo: 1, hoursOffset: 8, status: 'after_sale', buyerIdx: 8, lines: [{ pid: 'prd-05', qty: 1 }], logistics: '中通快递', tracking: 'ZT784910293841', afterSaleReason: '尺寸与床头柜不太匹配，申请7天无理由退货退款（未拆封）' },
    { daysAgo: 2, hoursOffset: 3, status: 'after_sale', buyerIdx: 9, lines: [{ pid: 'prd-11', qty: 1 }], logistics: '顺丰速运', tracking: 'SF149082736451', afterSaleReason: '拍错规格，想重新下单200W版本，申请仅退款' },
    { daysAgo: 2, hoursOffset: 9, status: 'after_sale', buyerIdx: 10, lines: [{ pid: 'prd-18', qty: 1 }], logistics: '圆通速递', tracking: 'YT992837461520', afterSaleReason: '外盒物流运输有轻微压痕，送人不合适申请退货' },
    { daysAgo: 3, hoursOffset: 4, status: 'after_sale', buyerIdx: 11, lines: [{ pid: 'prd-09', qty: 3 }], logistics: '中通快递', tracking: 'ZT784910112290', afterSaleReason: '多拍了一套，申请退回其中1套（协商退全单重拍）' },

    // 待付款（3笔）
    { daysAgo: 0, hoursOffset: 0, status: 'pending_payment', buyerIdx: 12, lines: [{ pid: 'prd-01', qty: 1 }] },
    { daysAgo: 0, hoursOffset: 1, status: 'pending_payment', buyerIdx: 13, lines: [{ pid: 'prd-12', qty: 1 }] },
    { daysAgo: 0, hoursOffset: 2, status: 'pending_payment', buyerIdx: 14, lines: [{ pid: 'prd-17', qty: 2 }] },

    // 已发货（7笔）
    { daysAgo: 1, hoursOffset: 6, status: 'shipped', buyerIdx: 0, lines: [{ pid: 'prd-04', qty: 2 }], logistics: '顺丰速运', tracking: 'SF148293048291' },
    { daysAgo: 1, hoursOffset: 10, status: 'shipped', buyerIdx: 2, lines: [{ pid: 'prd-12', qty: 1 }], logistics: '顺丰速运', tracking: 'SF148293119820' },
    { daysAgo: 2, hoursOffset: 4, status: 'shipped', buyerIdx: 4, lines: [{ pid: 'prd-07', qty: 1 }, { pid: 'prd-09', qty: 1 }], logistics: '中通快递', tracking: 'ZT783920194812' },
    { daysAgo: 2, hoursOffset: 7, status: 'shipped', buyerIdx: 6, lines: [{ pid: 'prd-15', qty: 1 }, { pid: 'prd-17', qty: 1 }], logistics: '圆通速递', tracking: 'YT981203948571' },
    { daysAgo: 2, hoursOffset: 11, status: 'shipped', buyerIdx: 8, lines: [{ pid: 'prd-06', qty: 1 }], logistics: '德邦快递', tracking: 'DPK392019482716' },
    { daysAgo: 3, hoursOffset: 2, status: 'shipped', buyerIdx: 10, lines: [{ pid: 'prd-13', qty: 2 }], logistics: '顺丰速运', tracking: 'SF148271625344' },
    { daysAgo: 3, hoursOffset: 8, status: 'shipped', buyerIdx: 12, lines: [{ pid: 'prd-02', qty: 4 }], logistics: '德邦快递', tracking: 'DPK392018873612' },

    // 已完成（8笔）
    { daysAgo: 4, hoursOffset: 3, status: 'completed', buyerIdx: 1, lines: [{ pid: 'prd-01', qty: 1 }], logistics: '德邦快递', tracking: 'DPK391928374615' },
    { daysAgo: 4, hoursOffset: 9, status: 'completed', buyerIdx: 3, lines: [{ pid: 'prd-08', qty: 2 }], logistics: '顺丰速运', tracking: 'SF148102938475' },
    { daysAgo: 5, hoursOffset: 2, status: 'completed', buyerIdx: 5, lines: [{ pid: 'prd-11', qty: 3 }], logistics: '中通快递', tracking: 'ZT782910384756' },
    { daysAgo: 5, hoursOffset: 7, status: 'completed', buyerIdx: 7, lines: [{ pid: 'prd-16', qty: 2 }, { pid: 'prd-18', qty: 1 }], logistics: '圆通速递', tracking: 'YT980192837465' },
    { daysAgo: 6, hoursOffset: 4, status: 'completed', buyerIdx: 9, lines: [{ pid: 'prd-03', qty: 1 }], logistics: '德邦快递', tracking: 'DPK391827364519' },
    { daysAgo: 6, hoursOffset: 10, status: 'completed', buyerIdx: 11, lines: [{ pid: 'prd-14', qty: 2 }], logistics: '申通快递', tracking: 'ST771829304958' },
    { daysAgo: 7, hoursOffset: 5, status: 'completed', buyerIdx: 13, lines: [{ pid: 'prd-06', qty: 1 }, { pid: 'prd-04', qty: 1 }], logistics: '顺丰速运', tracking: 'SF147928374610' },
    { daysAgo: 8, hoursOffset: 6, status: 'completed', buyerIdx: 14, lines: [{ pid: 'prd-07', qty: 2 }], logistics: '中通快递', tracking: 'ZT781928374650' },
  ];

  return specs.map((spec, idx) => {
    const dt = getDaysAgoDate(spec.daysAgo);
    dt.setHours(Math.max(8, 20 - spec.hoursOffset), (idx * 17 + 13) % 60, (idx * 23 + 9) % 60);
    const createdAt = formatDateTime(dt);
    const paidDt = new Date(dt.getTime() + 180 * 1000);
    const shippedDt = new Date(dt.getTime() + 4 * 3600 * 1000);

    const items = spec.lines.map((line) => {
      const p = byId.get(line.pid)!;
      return {
        productId: p.id,
        skuCode: p.skuCode,
        name: p.name,
        spec: p.spec,
        artType: p.artType,
        price: p.price,
        cost: p.cost,
        quantity: line.qty,
      };
    });

    const firstProduct = byId.get(spec.lines[0].pid)!;
    const totalAmount = items.reduce((sum, i) => sum + i.price * i.quantity, 0);
    const totalCost = items.reduce((sum, i) => sum + i.cost * i.quantity, 0);
    const buyer = BUYER_POOL[spec.buyerIdx % BUYER_POOL.length];

    // 确定性 18 位订单号
    const y = String(dt.getFullYear()).slice(-2);
    const m = String(dt.getMonth() + 1).padStart(2, '0');
    const d = String(dt.getDate()).padStart(2, '0');
    const orderNo = `24${y}${m}${d}${String(884102930000 + idx * 7919).slice(0, 12)}`;

    return {
      id: `ord-init-${idx + 1}`,
      orderNo,
      storeId: firstProduct.storeId,
      buyerNick: buyer.nick,
      receiverName: buyer.name,
      receiverPhone: buyer.phone,
      receiverAddress: buyer.addr,
      createdAt,
      paidAt: spec.status !== 'pending_payment' ? formatDateTime(paidDt) : undefined,
      shippedAt:
        spec.status === 'shipped' || spec.status === 'completed' || spec.status === 'after_sale'
          ? formatDateTime(shippedDt)
          : undefined,
      status: spec.status,
      items,
      totalAmount,
      totalCost,
      logisticsCompany: spec.logistics,
      trackingNo: spec.tracking,
      buyerNote: spec.note,
      afterSaleReason: spec.afterSaleReason,
    };
  });
}

export function createInitialState(): AppState {
  const nowStr = formatDateTime(new Date());
  const stores = DEFAULT_STORES.map((s) => ({ ...s, lastSyncAt: nowStr }));
  const products = DEFAULT_PRODUCTS.map((p) => ({
    ...p,
    allocations: p.allocations.map((a) => ({ ...a })),
  }));
  const orders = createInitialOrders(products);
  const dailyMetrics = createDailyMetrics();

  return {
    session: {
      loggedIn: false,
      userEmail: 'admin@yundiantong.cn',
      userName: '陈致远',
      roleName: '运营总监',
      loginAt: '',
    },
    stores,
    products,
    orders,
    dailyMetrics,
    settings: { ...DEFAULT_SETTINGS },
    lastGlobalSyncAt: nowStr,
  };
}

export function generateSyncedOrdersBatch(
  stores: StoreItem[],
  products: ProductItem[],
  count: number
): OrderRecord[] {
  const onSaleProducts = products.filter((p) => p.status === 'on_sale');
  const pool = onSaleProducts.length > 0 ? onSaleProducts : products;
  const notes = [
    undefined,
    undefined,
    '请仔细检查外包装完好再发货',
    '麻烦发顺丰，谢谢掌柜',
    '工作日白天均可签收',
    undefined,
  ];

  const batch: OrderRecord[] = [];
  const now = new Date();

  for (let i = 0; i < count; i++) {
    const product = pool[Math.floor(Math.random() * pool.length)];
    // 确保店铺存在于当前店铺列表
    const storeExists = stores.some((s) => s.id === product.storeId);
    const storeId = storeExists ? product.storeId : stores[0].id;
    const qty = product.price > 1000 ? 1 : Math.random() > 0.65 ? 2 : 1;
    const buyer = BUYER_POOL[Math.floor(Math.random() * BUYER_POOL.length)];
    const orderTime = new Date(now.getTime() - i * 47 * 1000);
    const createdAt = formatDateTime(orderTime);
    const paidAt = formatDateTime(new Date(orderTime.getTime() + 18 * 1000));

    batch.push({
      id: `ord-sync-${Date.now()}-${i}`,
      orderNo: generateTmallOrderNo(orderTime),
      storeId,
      buyerNick: buyer.nick,
      receiverName: buyer.name,
      receiverPhone: buyer.phone,
      receiverAddress: buyer.addr,
      createdAt,
      paidAt,
      status: 'pending_shipment',
      items: [
        {
          productId: product.id,
          skuCode: product.skuCode,
          name: product.name,
          spec: product.spec,
          artType: product.artType,
          price: product.price,
          cost: product.cost,
          quantity: qty,
        },
      ],
      totalAmount: product.price * qty,
      totalCost: product.cost * qty,
      buyerNote: notes[Math.floor(Math.random() * notes.length)],
      isSyncedDelta: true,
    });
  }

  return batch;
}
