// 一般的左鍵或鍵盤點擊；開新分頁、新視窗等操作不算
export const isPlainClick = (event) =>
  event.button === 0 && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey;
