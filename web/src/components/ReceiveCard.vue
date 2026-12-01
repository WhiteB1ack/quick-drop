<script lang="ts" setup>
import { ref } from 'vue';
import { createTransferDownload } from '../api/transfer';

const pickupCode = ref('');
const isDownloading = ref(false);
const errorMsg = ref('');
const downloadRecord = ref<{
  code: string;
  fileName: string;
  fileSize: number;
  time: string;
} | null>(null);

const formatBytes = (bytes: number): string => {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
};

// 从 Content-Disposition 响应头解析后端编码后的原文件名
const parseFileNameFromHeader = (disposition?: string): string => {
  if (!disposition) return `quickdrop_${pickupCode.value}`;
  // 匹配后端的 filename*=UTF-8''xxx
  const utf8Match = disposition.match(/filename\*=UTF-8''([^;]+)/i);
  if (utf8Match && utf8Match[1]) {
    return decodeURIComponent(utf8Match[1]);
  }
  const normalMatch = disposition.match(/filename="?([^";]+)"?/i);
  if (normalMatch && normalMatch[1]) {
    return decodeURIComponent(normalMatch[1]);
  }
  return `quickdrop_${pickupCode.value}`;
};

const handleDownload = async () => {
  const code = pickupCode.value.trim();
  if (!code) {
    errorMsg.value = '请输入 4 位提取码。';
    return;
  }
  if (isDownloading.value) return;

  isDownloading.value = true;
  errorMsg.value = '';
  downloadRecord.value = null;

  try {
    const res: any = await createTransferDownload(code);
    // 兼容拦截器直接返回 blob 或返回完整 AxiosResponse 的情况
    const blob: Blob = res?.data instanceof Blob ? res.data : res;
    const disposition: string | undefined = res?.headers?.['content-disposition'];
    const fileName = parseFileNameFromHeader(disposition);

    // 创建临时对象 URL 并触发浏览器下载
    const blobUrl = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = blobUrl;
    link.download = fileName;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    window.URL.revokeObjectURL(blobUrl);

    downloadRecord.value = {
      code,
      fileName,
      fileSize: blob.size,
      time: new Date().toLocaleTimeString(),
    };
  } catch (error: any) {
    // 当 responseType 为 'blob' 时，后端返回的 400/410/404 JSON 错误也会被包成 Blob
    const errBlob = error?.response?.data;
    if (errBlob instanceof Blob) {
      try {
        const text = await errBlob.text();
        const json = JSON.parse(text);
        errorMsg.value = json.message || '提取失败，请检查提取码。';
      } catch {
        errorMsg.value = '提取失败，服务器响应异常。';
      }
    } else {
      errorMsg.value = error?.response?.data?.message || '提取失败，请检查网络或后端服务。';
    }
  } finally {
    isDownloading.value = false;
  }
};
</script>

<template>
  <div id="leftsplit-right" class="ref-page receive-card">
    <div class="ref-index">
      Index : <router-link to="/">文件传输入口</router-link> | <span>取件提取</span>
    </div>

    <div class="section">
      <h2>01. 输入提取码 (Receive File)</h2>
      <p class="desc">输入发件方生成的 4 位临时提取码以获取文件。</p>

      <form class="receive-control" @submit.prevent="handleDownload">
        <input
          v-model="pickupCode"
          type="text"
          maxlength="4"
          placeholder="例如: A9K2"
          class="flong-input"
          :disabled="isDownloading"
        />
        <div class="action-row">
          <button
            type="submit"
            class="flong-btn"
            :disabled="!pickupCode.trim() || isDownloading"
          >
            {{ isDownloading ? '[ 提取中... ]' : '[ 提取文件 ]' }}
          </button>
          <a
            v-if="pickupCode && !isDownloading"
            href="javascript:void(0)"
            class="clear-link"
            @click="pickupCode = ''; errorMsg = ''"
          >
            清空
          </a>
        </div>
      </form>

      <p v-if="errorMsg" class="status-error">
        Error: {{ errorMsg }}
      </p>
    </div>

    <div v-if="downloadRecord" class="section">
      <h2>02. 提取回执 (Download Receipt)</h2>
      <table class="ref-table">
        <thead>
          <tr>
            <th>记录项</th>
            <th>详情</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>使用提取码 (Code)</td>
            <td><code>{{ downloadRecord.code }}</code></td>
          </tr>
          <tr>
            <td>下载文件名 (File)</td>
            <td><code>{{ downloadRecord.fileName }}</code></td>
          </tr>
          <tr>
            <td>接收体积 (Size)</td>
            <td><code>{{ formatBytes(downloadRecord.fileSize) }}</code></td>
          </tr>
          <tr>
            <td>完成时间 (Time)</td>
            <td><code>{{ downloadRecord.time }}</code></td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>

<style scoped>
.receive-card {
  font-family: Arial, sans-serif;
  font-size: 0.8125em;
  line-height: 18px;
  color: #000000;
  background-color: #ffffff;
}

.ref-index {
  padding-bottom: 8px;
  margin-bottom: 16px;
}

.ref-index a {
  color: #000000;
  text-decoration: underline;
}

.ref-index a:hover {
  color: #ffffff;
  background-color: #000000;
}

.section {
  border-top: 1px solid #000000;
  padding-top: 12px;
  margin-top: 20px;
}

h2 {
  font-size: 1em;
  font-weight: bold;
  margin: 0 0 8px 0;
}

.desc {
  color: #666666;
  margin: 0 0 12px 0;
}

.receive-control {
  margin: 12px 0;
}

/* 直角纯黑白文本输入框，等宽大字距方便核对 4 位提取码 */
.flong-input {
  font-family: Consolas, Menlo, Monaco, "Courier New", monospace;
  font-size: 14px;
  letter-spacing: 3px;
  color: #000000;
  background-color: #ffffff;
  border: 1px solid #000000;
  border-radius: 0;
  padding: 4px 8px;
  width: 140px;
  margin-bottom: 10px;
  display: block;
  outline: none;
}

.flong-input::placeholder {
  color: #666666;
  letter-spacing: normal;
  font-size: 12px;
}

.action-row {
  display: flex;
  align-items: center;
  gap: 14px;
}

.flong-btn {
  font-family: Consolas, Menlo, Monaco, "Courier New", monospace;
  font-size: 12px;
  color: #000000;
  background-color: #ffffff;
  border: 1px solid #000000;
  border-radius: 0;
  padding: 3px 10px;
  cursor: pointer;
}

.flong-btn:hover:not(:disabled) {
  color: #ffffff;
  background-color: #000000;
}

.flong-btn:disabled {
  color: #666666;
  border-color: #cccccc;
  cursor: not-allowed;
}

.clear-link {
  color: #000000;
  text-decoration: underline;
  font-size: 12px;
}

.clear-link:hover {
  color: #ffffff;
  background-color: #000000;
}

.status-error {
  font-family: Consolas, Menlo, Monaco, "Courier New", monospace;
  font-size: 12px;
  color: #000000;
  margin-top: 10px;
}

.ref-table {
  width: 100%;
  border-collapse: collapse;
  background-color: #ffffff;
  margin-top: 8px;
}

.ref-table th {
  text-align: left;
  font-weight: bold;
  padding: 4px 8px 4px 0;
  border-bottom: 1px solid #000000;
}

.ref-table td {
  padding: 5px 8px 5px 0;
  border-bottom: 1px dotted #cccccc;
  vertical-align: top;
}

.ref-table tbody tr:last-child td {
  border-bottom: none;
}

code {
  font-family: Consolas, Menlo, Monaco, "Courier New", monospace;
  font-size: 12px;
  background: transparent;
  padding: 0;
}
</style>