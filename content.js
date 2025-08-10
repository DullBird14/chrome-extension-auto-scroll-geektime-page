let scrollInterval;
let lastScrollPosition = 0;
let scrollChangeCount = 0;

console.log("content.js 脚本已加载");

// 确保脚本只被加载一次
if (window.hasScrollExtensionLoaded) {
  console.log("content.js 脚本已加载，但避免重复执行");
} else {
  window.hasScrollExtensionLoaded = true;
  console.log("content.js 脚本首次加载");
}

chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  console.log("content.js 收到消息:", request);
  if (request.action === 'start') {
    // 使用默认灵敏度50，如果未提供
    startScrolling(request.speed, request.sensitivity || 50);
    sendResponse({status: "started"});
  } else if (request.action === 'stop') {
    stopScrolling();
    sendResponse({status: "stopped"});
  }
  return true; // 保持消息通道开放
});

function startScrolling(speed, sensitivity) {
  console.log(`开始滚动，速度: ${speed}, 灵敏度: ${sensitivity}`);
  stopScrolling(); // 确保只有一个interval在运行

  // --- 智能滚动元素检测 ---
  let scroller = {
    element: window,
    scrollable: document.documentElement,
    isCustom: false
  };

  // 1. 尝试最精确的选择器
  let customScrollerElement = document.querySelector('.Index_contentWrap_qmM23 .simplebar-content-wrapper');
  
  // 2. 如果找不到，尝试通用的选择器
  if (!customScrollerElement) {
    customScrollerElement = document.querySelector('.simplebar-content-wrapper');
  }

  if (customScrollerElement) {
    console.log("检测到自定义滚动条元素: ", customScrollerElement);
    scroller = {
      element: customScrollerElement,
      scrollable: customScrollerElement,
      isCustom: true
    };
  } else {
    console.log("使用原生页面滚动条。");
  }
  // --- 检测结束 ---

  const scrollAmount = speed / sensitivity;
  
  lastScrollPosition = scroller.isCustom ? scroller.element.scrollTop : window.scrollY;
  scrollChangeCount = 0;

  scrollInterval = setInterval(() => {
    if (!document || !document.documentElement) {
      stopScrolling();
      return;
    }

    const currentPosition = scroller.isCustom ? scroller.element.scrollTop : window.scrollY;
    const viewportHeight = scroller.isCustom ? scroller.element.clientHeight : window.innerHeight;
    const totalHeight = scroller.scrollable.scrollHeight;
    const scrollPosition = currentPosition + viewportHeight;

    // 统一滚动逻辑
    if (scroller.isCustom) {
      scroller.element.scrollTop += scrollAmount;
    } else {
      window.scrollBy(0, scrollAmount);
    }
    
    // 检查滚动位置是否真的变化 (处理浮点数精度问题)
    const newPosition = scroller.isCustom ? scroller.element.scrollTop : window.scrollY;
    if (Math.abs(newPosition - lastScrollPosition) > 0.1) {
      scrollChangeCount = 0;
      lastScrollPosition = newPosition;
    } else {
      scrollChangeCount++;
      if (scrollChangeCount > 10) {
        console.log(`滚动位置长时间未变化，可能已到底部或被阻挡，停止滚动。`);
        stopScrolling();
        chrome.storage.sync.set({ isScrolling: false });
        return;
      }
    }
    
    // 检查是否接近页面底部 (增加 1px 容差)
    if (scrollPosition + 1 >= totalHeight) {
      console.log(`已滚动到底部 (当前: ${scrollPosition}, 总高: ${totalHeight})，停止。`);
      stopScrolling();
      chrome.storage.sync.set({ isScrolling: false });
    }
  }, 20);
}

function stopScrolling() {
  if (scrollInterval) {
    console.log("停止滚动。");
    clearInterval(scrollInterval);
    scrollInterval = null;
    lastScrollPosition = 0;
    scrollChangeCount = 0;
  }
}

// 页面卸载时清理
window.addEventListener('beforeunload', () => {
  stopScrolling();
});