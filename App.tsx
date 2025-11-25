import React, { useState } from 'react';
import { BilliardCanvas } from './components/BilliardCanvas';
import { ExplanationPanel } from './components/ExplanationPanel';

export default function App() {
  // Aim angle in degrees relative to the center line.
  // 0 = Full hit (Straight).
  // Negative = Hit Left side of ball (OB goes Right).
  // Positive = Hit Right side of ball (OB goes Left).
  const [aimAngle, setAimAngle] = useState<number>(30);

  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-white">
      {/* Left Panel: Controls and Explanation */}
      <div className="w-full md:w-1/3 p-6 md:p-8 border-r border-gray-200 flex flex-col gap-8 bg-slate-50/50">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 mb-2">台球瞄准原理演示</h1>
          <p className="text-sm text-gray-500">Billiards Aiming & Tangent Line Simulator</p>
        </div>

        <div className="space-y-6">
          <div className="space-y-2">
            <div className="flex justify-between text-sm font-medium text-gray-700">
              <span>击打左侧 (去右边)</span>
              <span>角度: {aimAngle}°</span>
              <span>击打右侧 (去左边)</span>
            </div>
            <input
              type="range"
              min="-90"
              max="90"
              step="1"
              value={aimAngle}
              onChange={(e) => setAimAngle(Number(e.target.value))}
              className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-blue-600"
            />
            <p className="text-xs text-center text-gray-400 mt-1">
              拖动滑块或直接拖动<span className="font-bold text-gray-600">假想球</span>改变击球点
            </p>
          </div>

          <ExplanationPanel />
        </div>
        
        <div className="mt-auto p-4 bg-blue-50 rounded-lg border border-blue-100 text-sm text-blue-800">
          <p className="font-semibold mb-1">交互更新：拖动双球</p>
          <p>
            1. <span className="font-bold">拖动母球 (白球)</span>：改变击球的起始位置，观察切球角度变化。<br/>
            2. <span className="font-bold">拖动假想球</span>：绕着目标球移动，改变目标球的进球方向。
            <br/><br/>
            观察正视图的变化，理解不同角度下的"薄厚"重叠关系。
          </p>
        </div>
      </div>

      {/* Right Panel: Visualization */}
      <div className="w-full md:w-2/3 relative bg-white overflow-hidden flex items-center justify-center p-4">
        <BilliardCanvas angle={aimAngle} onAngleChange={setAimAngle} />
      </div>
    </div>
  );
}