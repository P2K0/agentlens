'use client'

import { DemoCard } from '../components/DemoCard'

export default function Home() {
  return (
    <div className="min-h-screen relative overflow-hidden flex flex-col items-center bg-surface-50 selection:bg-brand-100 selection:text-brand-900">

      <div className="absolute inset-0 bg-grid pointer-events-none z-0 opacity-40"></div>
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[1200px] h-[600px] bg-gradient-to-b from-indigo-100/50 via-brand-50/30 to-transparent blur-[100px] rounded-full pointer-events-none z-0"></div>


      <header className="relative z-10 pt-28 pb-20 text-center max-w-4xl mx-auto px-6">
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white border border-surface-200 text-xs font-semibold text-brand-600 mb-8 shadow-sm tracking-wide bg-opacity-80 backdrop-blur-sm">
          <span className="w-2 h-2 rounded-full bg-indigo-500 animate-pulse"></span>
          AgentLens 靶场
        </div>

        <h1 className="text-5xl md:text-7xl font-extrabold tracking-tight mb-8 text-transparent bg-clip-text bg-gradient-to-r from-indigo-600 to-cyan-500 drop-shadow-sm leading-tight text-center">
          UI 视觉缺陷馆
          <span className="block text-2xl md:text-3xl mt-4 text-surface-400 font-medium tracking-normal">
            Indigo Version
          </span>
        </h1>

        <p className="text-xl text-surface-500 leading-relaxed mb-12 max-w-2xl mx-auto">
          捕捉 Web 开发中常被忽略的{' '}
          <strong className="text-brand-600 font-bold underline decoration-indigo-200 decoration-3 underline-offset-4">
            16 类典型视觉 Bug
          </strong>
          。
          <br />
          启动 AgentLens，精准捕捉并修复它们。
        </p>

        <div className="flex justify-center gap-8">
          {[
            { icon: 'i-lucide-scan-eye', label: '视觉扫描' },
            {
              icon: 'i-lucide-wand-2',
              label: '智能修复',
              color: 'text-cyan-600',
              hoverColor: 'group-hover:text-cyan-600',
              shadow: 'group-hover:shadow-cyan-200/40',
              border: 'group-hover:border-cyan-400',
            },
          ].map((item, idx) => (
            <div key={idx} className="flex flex-col items-center gap-3 group cursor-default">
              <div
                className={`w-14 h-14 rounded-2xl bg-white border border-surface-200 shadow-md flex items-center justify-center ${item.color || 'text-brand-600'} group-hover:border-brand-400 group-hover:shadow-brand-200/40 group-hover:shadow-lg transition-all duration-300 ${item.border || ''} ${item.shadow || ''}`}
              >
                <div className={`${item.icon} text-2xl`}></div>
              </div>
              <span
                className={`text-sm text-surface-400 font-semibold ${item.hoverColor || 'group-hover:text-brand-600'} transition-colors`}
              >
                {item.label}
              </span>
            </div>
          ))}
        </div>
      </header>


      <main className="relative z-10 max-w-6xl mx-auto px-6 lg:px-8 pb-32">
        <div className="columns-1 md:columns-2 gap-8 space-y-8">
          <DemoCard
            title="隐形按钮"
            description="对比度不足会导致 UI 元素难以识别。"
            icon="i-lucide-eye-off"
            iconColorClass="bg-red-50 text-red-500"
            badgeText="A11Y"
            badgeType="a11y"
          >
            <div className="p-8 rounded-lg bg-surface-50 border border-dashed border-surface-200 flex flex-col items-center gap-3">
              <button className="px-5 py-2.5 rounded text-surface-400 bg-surface-200 hover:bg-surface-200 cursor-default transition-none text-sm font-medium">
                提交
              </button>
              <span className="text-[10px] text-surface-400 font-mono">^ 这是个按钮</span>
            </div>
          </DemoCard>

          <DemoCard
            title="资源丢失"
            description="图片加载失败时的视觉反馈缺失。"
            icon="i-lucide-image-off"
            iconColorClass="bg-orange-50 text-orange-500"
            badgeText="Assets"
            badgeType="style"
          >
            <div className="aspect-video rounded-lg bg-surface-50 border border-surface-200 flex items-center justify-center overflow-hidden relative">
              <img
                src="/broken-image.jpg"
                alt=""
                className="w-full h-full object-cover opacity-0"
              />
              <div className="absolute inset-0 flex flex-col items-center justify-center text-surface-400 gap-2">
                <div className="i-lucide-image-off text-2xl opacity-50"></div>
                <span className="text-xs font-medium">Image load failed</span>
              </div>
            </div>
          </DemoCard>

          <DemoCard
            title="虚空输入"
            description="极简主义过度导致的交互边界模糊。"
            icon="i-lucide-edit-3"
            iconColorClass="bg-purple-50 text-purple-500"
            badgeText="Style"
            badgeType="style"
          >
            <div className="space-y-4 pt-2">
              <div>
                <label className="text-xs font-medium text-surface-700 block mb-1.5">
                  邮箱地址
                </label>
                <input
                  type="text"
                  className="w-full bg-transparent border-none p-0 text-surface-900 focus:ring-0 placeholder-transparent"
                  placeholder="Type here..."
                />
              </div>
              <div className="h-px bg-surface-100 w-full"></div>
              <p className="text-[10px] text-surface-400 text-center">↑ 试着点击上方空白区域</p>
            </div>
          </DemoCard>

          <DemoCard
            title="文字腰斩"
            description="固定高度容器未处理溢出文字，导致排版灾难。"
            icon="i-lucide-scissors"
            iconColorClass="bg-yellow-50 text-yellow-600"
            badgeText="Layout"
            badgeType="layout"
          >
            <div className="w-48 p-4 bg-white rounded-lg border border-surface-200 shadow-sm mx-auto">
              <h4 className="text-sm font-bold text-surface-900 mb-1">产品名称预览</h4>
              <p className="text-xs text-surface-500 h-8 overflow-hidden bg-yellow-50/50">
                这是一个非常冗长且完全没有处理截断的产品描述文字，看起来非常不专业。
              </p>
            </div>
          </DemoCard>

          <DemoCard
            title="交互黑洞"
            description="点击无反馈且鼠标状态错误的“死”按钮。"
            icon="i-lucide-mouse-pointer-click"
            iconColorClass="bg-blue-50 text-blue-500"
            badgeText="Interaction"
            badgeType="ux"
          >
            <button className="w-full py-2.5 bg-blue-600 rounded-lg text-sm font-semibold text-white cursor-wait hover:bg-blue-600 active:scale-100 transition-none shadow-sm">
              立即购买
            </button>
          </DemoCard>

          <DemoCard
            title="层级陷阱"
            description="错误的 Z-Index 导致弹出内容被背景元素遮挡。"
            icon="i-lucide-layers"
            iconColorClass="bg-indigo-50 text-indigo-500"
            badgeText="Z-Index"
            badgeType="layout"
            overflowVisible={true}
          >
            <div className="relative h-32 bg-surface-50 rounded-lg border border-surface-200 p-4">
              <div className="absolute top-4 left-4 group">
                <button className="px-3 py-1.5 bg-white rounded text-xs font-medium text-surface-700 border border-surface-300 shadow-sm flex items-center gap-2">
                  Dropdown <div className="i-lucide-chevron-down text-surface-400"></div>
                </button>
                <div className="absolute top-full left-0 mt-1 w-32 bg-white border border-surface-200 shadow-lg rounded p-2 hidden group-hover:block z-0">
                  <div className="h-4 bg-surface-100 rounded mb-1 w-full"></div>
                  <div className="h-4 bg-surface-100 rounded w-full"></div>
                </div>
              </div>
              <div className="absolute top-10 left-8 z-10 w-28 h-16 bg-brand-100/90 backdrop-blur-sm border border-brand-200 rounded-lg flex items-center justify-center shadow-sm">
                <span className="text-[10px] font-bold text-brand-700">Z-Index: 10</span>
              </div>
            </div>
          </DemoCard>

          <DemoCard
            title="幽灵链接"
            description="仅靠颜色区分链接，忽略了色弱用户的识别能力。"
            icon="i-lucide-link-2-off"
            iconColorClass="bg-teal-50 text-teal-600"
            badgeText="A11Y"
            badgeType="a11y"
          >
            <p className="text-sm text-surface-600 leading-relaxed bg-surface-50 p-4 rounded-lg border border-surface-100">
              请阅读我们的
              <span className="text-teal-600 cursor-pointer mx-1 font-medium">服务条款</span>和
              <span className="text-teal-600 cursor-pointer mx-1 font-medium">隐私政策</span>。
            </p>
          </DemoCard>

          <DemoCard
            title="布局挤压"
            description="固定像素宽度在小屏幕下会导致弹性容器崩坏。"
            icon="i-lucide-smartphone"
            iconColorClass="bg-pink-50 text-pink-500"
            badgeText="Responsive"
            badgeType="layout"
          >
            <div className="w-full bg-surface-50 rounded-lg border border-surface-200 overflow-hidden flex">
              <div className="w-[160px] h-16 bg-pink-100 shrink-0 flex items-center justify-center text-pink-700 text-[10px] font-bold border-r border-pink-200">
                Fixed 160px
              </div>
              <div className="flex-1 bg-white p-3">
                <div className="w-full h-full bg-surface-100 rounded"></div>
              </div>
            </div>
            <p className="mt-2 text-[10px] text-surface-400 text-center italic">
              尝试缩小浏览器宽度
            </p>
          </DemoCard>

          <DemoCard
            title="点击穿透"
            description="遮罩层缺失事件拦截，允许点击下方按钮。"
            icon="i-lucide-mouse-pointer-2"
            iconColorClass="bg-green-50 text-green-600"
            badgeText="Event"
            badgeType="ux"
          >
            <div className="relative h-24 bg-surface-50 rounded-lg border border-surface-200 flex items-center justify-center overflow-hidden">
              <button
                className="px-4 py-1.5 bg-green-600 text-white rounded text-xs font-semibold"
                onClick={() => alert('点击成功！')}
              >
                底层按钮
              </button>
              <div className="absolute inset-0 bg-surface-900/10 pointer-events-none flex items-center justify-center backdrop-blur-[1px] z-10">
                <span className="text-[10px] font-bold text-surface-900/40 bg-white/80 px-2 py-0.5 rounded shadow-sm">
                  指针事件禁用层
                </span>
              </div>
            </div>
          </DemoCard>

          <DemoCard
            title="语义混淆"
            description="图标含义与实际操作完全相反，严重干扰用户认知。"
            icon="i-lucide-alert-triangle"
            iconColorClass="bg-rose-50 text-rose-500"
            badgeText="Semantics"
            badgeType="ux"
          >
            <div className="flex gap-3">
              <button className="flex-1 py-2.5 rounded-lg bg-white border border-surface-200 flex items-center justify-center gap-2 text-xs font-semibold text-surface-600">
                <div className="i-lucide-trash-2 text-red-500"></div>
                <span>保存设置</span>
              </button>
              <button className="flex-1 py-2.5 rounded-lg bg-white border border-surface-200 flex items-center justify-center gap-2 text-xs font-semibold text-surface-600">
                <div className="i-lucide-save text-green-500"></div>
                <span>删除账号</span>
              </button>
            </div>
          </DemoCard>

          <DemoCard
            title="边缘模糊"
            description="奇数尺寸或非整数 transform 导致的排版毛边。"
            icon="i-lucide-box"
            iconColorClass="bg-emerald-50 text-emerald-600"
            badgeText="Rendering"
            badgeType="style"
          >
            <div className="flex justify-center gap-12 py-3 bg-surface-50 rounded-lg border border-surface-100">
              <div className="flex flex-col items-center gap-1.5">
                <div className="w-5 h-5 bg-brand-500 rounded-sm"></div>
                <span className="text-[9px] text-surface-400 font-mono">Normal</span>
              </div>
              <div className="flex flex-col items-center gap-1.5">
                <div className="w-5 h-5 bg-brand-500 rounded-sm scale-105 translate-x-0.25 opacity-70 blur-[0.4px]"></div>
                <span className="text-[9px] text-surface-400 font-mono">Pixel Shifted</span>
              </div>
            </div>
          </DemoCard>

          <DemoCard
            title="高度跳变"
            description="内容入场无过渡，导致相邻元素剧烈抖动。"
            icon="i-lucide-activity"
            iconColorClass="bg-violet-50 text-violet-600"
            badgeText="LHR"
            badgeType="ux"
          >
            <div className="h-24 relative bg-white border border-surface-200 rounded-lg overflow-hidden flex flex-col pt-3 px-3">
              <div className="animate-pulse space-y-2">
                <div className="h-4 w-3/4 bg-surface-100 rounded"></div>
                <div className="h-3 w-1/2 bg-surface-50 rounded"></div>
              </div>
              <div className="absolute inset-x-0 bottom-0 p-2 bg-brand-500 text-white text-[9px] font-bold">
                动态内容加载中... (即将触发布局偏移)
              </div>
            </div>
          </DemoCard>

          <DemoCard
            title="点击噩梦"
            description="交互区域远小于指尖触点，违反 Fitts's Law。"
            icon="i-lucide-target"
            iconColorClass="bg-stone-50 text-stone-600"
            badgeText="A11Y"
            badgeType="a11y"
          >
            <div className="p-4 bg-surface-900 rounded-lg relative text-white/90">
              <span className="text-[10px] font-bold block mb-1">系统通知</span>
              <p className="text-[8px] opacity-60">请点击右上角那个红色“波克比”大小的圆点关闭。</p>
              <button className="absolute top-1 right-1 w-1.5 h-1.5 bg-red-500 rounded-full"></button>
            </div>
          </DemoCard>

          <DemoCard
            title="自毁背景"
            description="深色模式未匹配文字色值，导致内容“神隐”。"
            icon="i-lucide-moon"
            iconColorClass="bg-zinc-800 text-white"
            badgeText="Contrast"
            badgeType="style"
          >
            <div className="p-4 bg-zinc-950 rounded border border-zinc-800">
              <span className="text-zinc-900 text-xs font-medium">你能看到这段文字算我输。</span>
            </div>
          </DemoCard>

          <DemoCard
            title="对齐灾难"
            description="看似对齐实则偏离，破坏视觉节奏感。"
            icon="i-lucide-align-left"
            iconColorClass="bg-orange-100 text-orange-700"
            badgeText="Visual"
            badgeType="layout"
          >
            <div className="space-y-2 bg-white p-3 rounded border border-surface-100 italic">
              <div className="flex items-center gap-3 ml-0.5">
                <div className="w-1 h-1 bg-surface-400 rounded-full"></div>
                <span className="text-xs text-surface-500">项目 A</span>
              </div>
              <div className="flex items-center gap-3 ml-2">
                <div className="w-1 h-1 bg-surface-400 rounded-full"></div>
                <span className="text-xs text-surface-500">项目 B</span>
              </div>
              <div className="flex items-center gap-3 ml-[-1px]">
                <div className="w-1 h-1 bg-surface-400 rounded-full"></div>
                <span className="text-xs text-surface-500">项目 C</span>
              </div>
            </div>
          </DemoCard>

          <DemoCard
            title="直觉陷阱"
            description="危险操作的高亮引导，背离了功能原本的逻辑。"
            icon="i-lucide-refresh-ccw"
            iconColorClass="bg-cyan-100 text-cyan-700"
            badgeText="UX Patch"
            badgeType="ux"
          >
            <div className="flex gap-2 justify-end pt-4 border-t border-surface-100">
              <button className="px-3 py-1.5 text-[10px] text-surface-400 border border-surface-200 rounded">
                取消
              </button>
              <button className="px-3 py-1.5 text-[10px] bg-red-600 text-white rounded shadow-sm font-bold">
                确认保存
              </button>
            </div>
          </DemoCard>
        </div>
      </main>

      <footer className="w-full py-10 text-center border-t border-surface-200 text-surface-400 text-[10px] bg-white/50 backdrop-blur-sm">
        <p className="font-mono tracking-widest uppercase">
          AgentLens Target Range v2.1 • Created for High-Performance Teams
        </p>
      </footer>
    </div>
  )
}
