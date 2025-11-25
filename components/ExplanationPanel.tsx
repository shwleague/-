import React from 'react';

export const ExplanationPanel: React.FC = () => {
  return (
    <div className="prose prose-slate text-gray-800 space-y-6 text-sm leading-relaxed">
      <div className="space-y-2">
        <h3 className="font-bold text-lg text-gray-900">假想球瞄准法 (Ghost Ball)</h3>
        <p>
          之前的说法是特定角度的简易瞄准法，并不适用于所有角度。现在的演示是通用的<span className="font-bold text-blue-600">假想球原理</span>：
        </p>
      </div>

      <div className="space-y-4">
        <div className="bg-white p-3 rounded-md border border-gray-200 shadow-sm">
          <p className="font-semibold text-gray-900 mb-1">1. 确定进球线</p>
          <p className="text-gray-600">
            连接袋口中心和目标球中心，这条线就是目标球的行进路线。
          </p>
        </div>

        <div className="bg-white p-3 rounded-md border border-gray-200 shadow-sm">
          <p className="font-semibold text-gray-900 mb-1">2. 放置假想球</p>
          <p className="text-gray-600">
            想象有一个球（<span className="text-gray-500 font-bold border-b border-dashed border-gray-500">虚线球</span>）紧贴着目标球，且位于进球线的延长线上。
          </p>
        </div>

        <div className="bg-white p-3 rounded-md border border-gray-200 shadow-sm">
          <p className="font-semibold text-gray-900 mb-1">3. 瞄准中心</p>
          <p className="text-gray-600">
            这是最关键的一步：<br/>
            将母球的<span className="font-bold text-red-600">中心点</span>，瞄准假想球的<span className="font-bold text-blue-600">中心点</span>击打。
          </p>
        </div>

        <div className="bg-blue-50 p-3 rounded-md border border-blue-100">
          <p className="font-semibold text-blue-800 mb-1">关于正视图 (右下角)</p>
          <p className="text-blue-700 text-xs">
            当您瞄准假想球中心时，实际视线中看到的是两个球的<span className="font-bold">重叠程度</span>（即球手常说的"薄厚"）。
            <br/>
            - 重叠多 = 厚球 (角度小)
            <br/>
            - 重叠少 = 薄球 (角度大)
          </p>
        </div>
      </div>
    </div>
  );
};