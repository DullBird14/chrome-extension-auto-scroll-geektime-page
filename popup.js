document.addEventListener('DOMContentLoaded', () => {
  const speedSlider = document.getElementById('speedSlider');
  const speedValue = document.getElementById('speedValue');
  const sensitivityInput = document.getElementById('sensitivityInput');
  const startStopButton = document.getElementById('startStopButton');

  // --- 初始化：加载已保存的设置 ---
  chrome.storage.sync.get(['scrollSpeed', 'sensitivity', 'isScrolling'], (result) => {
    // 设置速度滑块
    const savedSpeed = result.scrollSpeed || 50;
    speedSlider.value = savedSpeed;
    speedValue.textContent = savedSpeed;

    // 设置灵敏度输入框
    sensitivityInput.value = result.sensitivity || 50;

    // 更新按钮状态和文本
    if (result.isScrolling) {
      startStopButton.textContent = '停止滚动';
      startStopButton.classList.add('active');
    } else {
      startStopButton.textContent = '开始滚动';
      startStopButton.classList.remove('active');
    }
  });

  // --- 事件监听：当设置改变时保存 ---
  speedSlider.addEventListener('input', () => {
    const newSpeed = speedSlider.value;
    speedValue.textContent = newSpeed;
    chrome.storage.sync.set({ scrollSpeed: parseInt(newSpeed, 10) });
  });

  sensitivityInput.addEventListener('input', () => {
    chrome.storage.sync.set({ sensitivity: parseInt(sensitivityInput.value, 10) });
  });

  // --- 核心功能：开始/停止滚动 ---
  startStopButton.addEventListener('click', async () => {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    if (!tab.id) return;

    // 获取当前滚动状态，然后执行相反操作
    chrome.storage.sync.get(['isScrolling', 'scrollSpeed', 'sensitivity'], (result) => {
      const currentlyScrolling = result.isScrolling || false;
      const newScrollingState = !currentlyScrolling;

      // 更新存储中的状态
      chrome.storage.sync.set({ isScrolling: newScrollingState });

      // 更新按钮UI
      startStopButton.textContent = newScrollingState ? '停止滚动' : '开始滚动';
      if (newScrollingState) {
        startStopButton.classList.add('active');
      } else {
        startStopButton.classList.remove('active');
      }

      // 向 content.js 发送消息
      const message = {
        action: newScrollingState ? 'start' : 'stop',
        speed: result.scrollSpeed || 50,
        sensitivity: result.sensitivity || 50
      };

      chrome.tabs.sendMessage(tab.id, message, (response) => {
        if (chrome.runtime.lastError) {
          console.error('消息发送失败:', chrome.runtime.lastError.message);
          // 如果发送失败，可能需要将UI状态恢复
          chrome.storage.sync.set({ isScrolling: currentlyScrolling });
          startStopButton.textContent = currentlyScrolling ? '停止滚动' : '开始滚动';
          if (currentlyScrolling) startStopButton.classList.add('active');
          else startStopButton.classList.remove('active');
        }
      });
    });
  });
});
