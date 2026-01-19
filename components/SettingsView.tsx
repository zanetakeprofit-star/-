
import React, { useState } from 'react';
import { Settings } from '../types';

interface SettingsViewProps {
  settings: Settings;
  setSettings: (s: Settings) => void;
}

const SettingsView: React.FC<SettingsViewProps> = ({ settings, setSettings }) => {
  const [newUrl, setNewUrl] = useState('');

  const updateSetting = (key: keyof Settings, value: any) => {
    setSettings({ ...settings, [key]: value });
  };

  const addWhitelistUrl = () => {
    if (newUrl && !settings.whitelistUrls.includes(newUrl)) {
      setSettings({
        ...settings,
        whitelistUrls: [...settings.whitelistUrls, newUrl]
      });
      setNewUrl('');
    }
  };

  const removeWhitelistUrl = (url: string) => {
    setSettings({
      ...settings,
      whitelistUrls: settings.whitelistUrls.filter(u => u !== url)
    });
  };

  return (
    <div className="space-y-10 animate-in slide-in-from-bottom-4 duration-500">
      <div>
        <h2 className="text-3xl font-bold">偏好设置</h2>
        <p className="text-gray-400">自定义你的专属专注工作法</p>
      </div>

      <section className="space-y-6">
        <h3 className="text-lg font-bold flex items-center gap-2">
          <div className="w-1.5 h-6 bg-indigo-600 rounded-full"></div>
          时间间隔
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="apple-card p-6">
            <label className="block text-sm font-semibold text-gray-600 mb-4">专注时长 (分钟)</label>
            <input 
              type="range" min="5" max="90" step="5"
              value={settings.focusDuration}
              onChange={(e) => updateSetting('focusDuration', parseInt(e.target.value))}
              className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-indigo-600"
            />
            <div className="flex justify-between mt-2 text-xl font-bold text-gray-800">
              <span>5</span>
              <span>{settings.focusDuration}</span>
              <span>90</span>
            </div>
          </div>
          <div className="apple-card p-6">
            <label className="block text-sm font-semibold text-gray-600 mb-4">休息时长 (分钟)</label>
            <input 
              type="range" min="1" max="30" step="1"
              value={settings.breakDuration}
              onChange={(e) => updateSetting('breakDuration', parseInt(e.target.value))}
              className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-green-500"
            />
            <div className="flex justify-between mt-2 text-xl font-bold text-gray-800">
              <span>1</span>
              <span>{settings.breakDuration}</span>
              <span>30</span>
            </div>
          </div>
        </div>
      </section>

      <section className="space-y-6">
        <h3 className="text-lg font-bold flex items-center gap-2">
          <div className="w-1.5 h-6 bg-red-500 rounded-full"></div>
          沉浸锁机模式 (Beta)
        </h3>
        <div className="apple-card p-6 space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="font-semibold">启用自动全屏锁定</p>
              <p className="text-sm text-gray-400">开启番茄钟时将自动进入全屏，并监控浏览器活跃状态。</p>
            </div>
            <button 
              onClick={() => updateSetting('lockMode', !settings.lockMode)}
              className={`w-14 h-8 rounded-full transition-colors relative ${settings.lockMode ? 'bg-indigo-600' : 'bg-gray-200'}`}
            >
              <div className={`absolute top-1 left-1 w-6 h-6 bg-white rounded-full transition-transform ${settings.lockMode ? 'translate-x-6' : ''}`} />
            </button>
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-600 mb-2">紧急解锁密码</label>
            <input 
              type="text"
              value={settings.unlockKey}
              onChange={(e) => updateSetting('unlockKey', e.target.value)}
              className="px-4 py-2 border border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none w-full md:w-48"
            />
          </div>

          <div className="pt-4 border-t border-gray-50">
            <p className="font-semibold mb-3">白名单域名</p>
            <p className="text-xs text-gray-400 mb-4 italic">由于浏览器安全限制，锁定模式仅能通过全屏与失焦检测提醒。白名单内的网站将计为允许访问。</p>
            
            <div className="flex gap-2 mb-4">
              <input 
                type="text"
                placeholder="例如：quark.cn"
                value={newUrl}
                onChange={(e) => setNewUrl(e.target.value)}
                className="flex-1 px-4 py-2 border border-gray-200 rounded-xl outline-none"
              />
              <button 
                onClick={addWhitelistUrl}
                className="px-6 py-2 bg-indigo-600 text-white rounded-xl font-semibold hover:bg-indigo-700"
              >
                添加
              </button>
            </div>

            <div className="flex flex-wrap gap-2">
              {settings.whitelistUrls.map(url => (
                <div key={url} className="px-3 py-1 bg-gray-100 rounded-lg flex items-center gap-2 text-sm border border-gray-200">
                  <span>{url}</span>
                  <button onClick={() => removeWhitelistUrl(url)} className="text-gray-400 hover:text-red-500">×</button>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default SettingsView;
