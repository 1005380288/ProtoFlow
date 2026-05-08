import React, { useState, useMemo } from 'react';
import { Modal, Input, InputNumber, Button, Space } from 'antd';
import {
  LineChartOutlined,
  BarChartOutlined,
  PieChartOutlined,
  DotChartOutlined,
  RadarChartOutlined,
} from '@ant-design/icons';
import { useThemeStore } from '@/stores/themeStore';

interface ChartTemplatePanelProps {
  visible: boolean;
  onInsert: (htmlSnippet: string) => void;
  onClose: () => void;
}

type ChartType = 'line' | 'bar' | 'pie' | 'scatter' | 'radar';

interface ChartTypeItem {
  type: ChartType;
  label: string;
  icon: React.ReactNode;
}

const chartTypes: ChartTypeItem[] = [
  { type: 'line', label: '折线图', icon: <LineChartOutlined /> },
  { type: 'bar', label: '柱状图', icon: <BarChartOutlined /> },
  { type: 'pie', label: '饼图', icon: <PieChartOutlined /> },
  { type: 'scatter', label: '散点图', icon: <DotChartOutlined /> },
  { type: 'radar', label: '雷达图', icon: <RadarChartOutlined /> },
];

function generateUUID(): string {
  return 'xxxx-xxxx'.replace(/x/g, () => Math.floor(Math.random() * 16).toString(16));
}

function generateChartOption(type: ChartType, title: string): string {
  switch (type) {
    case 'line':
      // 折线图：月份销售数据
      return `{
    title: { text: '${title}', textStyle: { color: '#333' } },
    tooltip: { trigger: 'axis' },
    xAxis: { type: 'category', data: ['1月', '2月', '3月', '4月', '5月', '6月', '7月', '8月', '9月', '10月', '11月', '12月'] },
    yAxis: { type: 'value', name: '销售额(万元)' },
    series: [{ name: '销售额', data: [820, 932, 901, 934, 1290, 1330, 1320, 1150, 1080, 1230, 1410, 1500], type: 'line', smooth: true, color: '#7c5cfc' }]
  }`;
    case 'bar':
      // 柱状图：季度收入
      return `{
    title: { text: '${title}', textStyle: { color: '#333' } },
    tooltip: { trigger: 'axis' },
    xAxis: { type: 'category', data: ['Q1', 'Q2', 'Q3', 'Q4'] },
    yAxis: { type: 'value', name: '收入(万元)' },
    series: [
      { name: '2023年', data: [1200, 2000, 1500, 1800], type: 'bar', color: '#7c5cfc' },
      { name: '2024年', data: [1500, 2300, 1800, 2100], type: 'bar', color: '#4488ff' }
    ]
  }`;
    case 'pie':
      // 饼图：浏览器市场份额
      return `{
    title: { text: '${title}', textStyle: { color: '#333' }, left: 'center' },
    tooltip: { trigger: 'item', formatter: '{b}: {c} ({d}%)' },
    legend: { orient: 'vertical', left: 'left' },
    series: [{
      type: 'pie', radius: '55%', center: ['50%', '55%'],
      data: [
        { value: 63.8, name: 'Chrome' },
        { value: 19.3, name: 'Safari' },
        { value: 4.2, name: 'Firefox' },
        { value: 3.1, name: 'Edge' },
        { value: 9.6, name: '其他' }
      ],
      emphasis: { itemStyle: { shadowBlur: 10, shadowOffsetX: 0, shadowColor: 'rgba(0,0,0,0.5)' } }
    }]
  }`;
    case 'scatter':
      // 散点图：身高体重
      return `{
    title: { text: '${title}', textStyle: { color: '#333' } },
    tooltip: { trigger: 'item', formatter: '身高: {c0} cm<br/>体重: {c1} kg' },
    xAxis: { type: 'value', name: '身高(cm)', min: 150 },
    yAxis: { type: 'value', name: '体重(kg)', min: 40 },
    series: [{
      type: 'scatter', color: '#7c5cfc', symbolSize: 10,
      data: [[161,51],[167,59],[159,49],[157,63],[155,53],[170,59],[159,47],[166,69],[176,66],[160,75],[172,55],[165,58],[174,70],[163,52],[169,62],[158,48],[175,68],[171,60],[168,65],[162,56]]
    }]
  }`;
    case 'radar':
      // 雷达图：能力评估
      return `{
    title: { text: '${title}', textStyle: { color: '#333' } },
    tooltip: {},
    legend: { data: ['个人评估', '团队平均'], bottom: 0 },
    radar: {
      indicator: [
        { name: '编程能力', max: 100 },
        { name: '沟通能力', max: 100 },
        { name: '设计能力', max: 100 },
        { name: '项目管理', max: 100 },
        { name: '学习能力', max: 100 },
        { name: '团队协作', max: 100 }
      ]
    },
    series: [{
      type: 'radar',
      data: [
        { value: [90, 75, 80, 70, 95, 85], name: '个人评估', areaStyle: { opacity: 0.2 } },
        { value: [70, 80, 65, 75, 70, 80], name: '团队平均', areaStyle: { opacity: 0.2 } }
      ]
    }]
  }`;
  }
}

function generateHtml(type: ChartType, title: string, width: string, height: string): string {
  const uuid = generateUUID();
  const containerId = `chart-${uuid}`;
  const option = generateChartOption(type, title);
  return `<div id="${containerId}" style="width: ${width}; height: ${height};"></div>
<script src="https://cdn.jsdelivr.net/npm/echarts@5/dist/echarts.min.js"><\/script>
<script>
  var chart_${uuid.replace(/-/g, '_')} = echarts.init(document.getElementById('${containerId}'));
  chart_${uuid.replace(/-/g, '_')}.setOption(${option});
<\/script>`;
}

const ChartTemplatePanel: React.FC<ChartTemplatePanelProps> = ({ visible, onInsert, onClose }) => {
  const theme = useThemeStore((s) => s.currentTheme);
  const [selectedType, setSelectedType] = useState<ChartType>('line');
  const [title, setTitle] = useState('图表标题');
  const [width, setWidth] = useState<number>(600);
  const [height, setHeight] = useState<number>(400);

  const previewHtml = useMemo(() => {
    const html = generateHtml(selectedType, title, '100%', '100%');
    return `<!DOCTYPE html><html><head><meta charset="utf-8"></head><body style="margin:0;padding:0;">${html}</body></html>`;
  }, [selectedType, title]);

  const handleInsert = () => {
    const snippet = generateHtml(selectedType, title, `${width}px`, `${height}px`);
    onInsert(snippet);
    onClose();
  };

  return (
    <Modal
      title="插入图表"
      open={visible}
      onCancel={onClose}
      width={720}
      footer={null}
      destroyOnClose
    >
      <div style={{ display: 'flex', gap: 16 }}>
        {/* 左侧：图表类型列表 */}
        <div style={{ width: 140, flexShrink: 0 }}>
          <div style={{ color: theme.textSecondary, fontSize: 12, marginBottom: 8, fontWeight: 500 }}>
            图表类型
          </div>
          {chartTypes.map((ct) => (
            <div
              key={ct.type}
              onClick={() => setSelectedType(ct.type)}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 8,
                padding: '8px 12px',
                borderRadius: 8,
                cursor: 'pointer',
                background: selectedType === ct.type ? 'rgba(124, 92, 252, 0.15)' : 'transparent',
                color: selectedType === ct.type ? theme.colorPrimary : theme.textPrimary,
                fontSize: 13,
                transition: 'all 0.15s',
                marginBottom: 4,
              }}
            >
              <span style={{ fontSize: 16 }}>{ct.icon}</span>
              {ct.label}
            </div>
          ))}
        </div>

        {/* 右侧：配置区 + 预览 */}
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 12 }}>
          {/* 配置表单：标题、宽度、高度 */}
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
            <div style={{ flex: '1 1 200px' }}>
              <div style={{ color: theme.textSecondary, fontSize: 11, marginBottom: 4 }}>标题</div>
              <Input size="small" value={title} onChange={(e) => setTitle(e.target.value)} />
            </div>
            <div style={{ flex: '0 0 100px' }}>
              <div style={{ color: theme.textSecondary, fontSize: 11, marginBottom: 4 }}>宽度 (px)</div>
              <InputNumber size="small" value={width} min={100} onChange={(v) => setWidth(v ?? 600)} style={{ width: '100%' }} />
            </div>
            <div style={{ flex: '0 0 100px' }}>
              <div style={{ color: theme.textSecondary, fontSize: 11, marginBottom: 4 }}>高度 (px)</div>
              <InputNumber size="small" value={height} min={100} onChange={(v) => setHeight(v ?? 400)} style={{ width: '100%' }} />
            </div>
          </div>

          {/* 预览区 */}
          <div
            style={{
              flex: 1,
              minHeight: 260,
              borderRadius: 8,
              overflow: 'hidden',
              border: `1px solid ${theme.borderColor}`,
            }}
          >
            <iframe
              srcDoc={previewHtml}
              style={{ width: '100%', height: '100%', border: 'none', minHeight: 260 }}
              sandbox="allow-scripts allow-same-origin"
              title="Chart Preview"
            />
          </div>

          {/* 插入按钮 */}
          <div style={{ textAlign: 'right' }}>
            <Space>
              <Button onClick={onClose}>取消</Button>
              <Button type="primary" onClick={handleInsert}>插入</Button>
            </Space>
          </div>
        </div>
      </div>
    </Modal>
  );
};

export default ChartTemplatePanel;
