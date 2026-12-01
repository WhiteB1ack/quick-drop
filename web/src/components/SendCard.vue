<script lang="ts" setup>
import { ref } from 'vue';
import { createTransfersUpload } from '../api/transfer';

const fileInputRef = ref<HTMLInputElement | null>(null);
const selectedFile = ref<File | null>(null);
const isUploading = ref(false);
const errorMsg = ref('');
const remainingDownloadings = ref(3)
const uploadResult = ref<{
  code: string;
  originalName: string;
  fileSize: number;
  expiresAt?: string;
} | null>(null);

const formatBytes = (bytes: number): string => {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
};

const handleFileChange = (event: Event) => {
  const target = event.target as HTMLInputElement;
  selectedFile.value = target.files?.[0] ?? null;
  errorMsg.value = '';
  uploadResult.value = null;
};

const handleClearFile = () => {
  selectedFile.value = null;
  errorMsg.value = '';
  if (fileInputRef.value) {
    fileInputRef.value.value = '';
  }
};

const handleTransfersUpload = async () => {
  if (!selectedFile.value || isUploading.value) return;

  isUploading.value = true;
  errorMsg.value = '';

  const formData = new FormData();
  formData.append('remainingDownloads', String(remainingDownloadings.value))  
  formData.append('file', selectedFile.value);

  try {
    // 兼容拦截器直接返回 data 或返回完整 AxiosResponse 的情况
    const res: any = await createTransfersUpload(formData);
    const data = res?.data ?? res;

    uploadResult.value = {
      code: data.code,
      originalName: data.originalName ?? selectedFile.value.name,
      fileSize: data.fileSize ?? selectedFile.value.size,
      expiresAt: data.expiresAt,
    };
  } catch (error: any) {
    errorMsg.value = error?.response?.data?.message || '上传失败，请检查网络或后端服务。';
    console.error('上传失败:', error);
  } finally {
    isUploading.value = false;
  }
};
</script>

<template>
  <div id="leftsplit-right" class="ref-page send-card">
    <div class="ref-index">
      Index : <span>文件传输入口</span> | <router-link to="/receive">取件提取</router-link>
    </div>

    <div class="section">
      <h2>01. 选择与提交 (Send File)</h2>
      <p class="desc">选择本地文件生成 4 位临时提取码，默认保留 24 小时。</p>

      <div class="upload-control">
        <input
          ref="fileInputRef"
          type="file"
          class="raw-file-input"
          @change="handleFileChange"
        />

      <p>请选择提取次数:</p>
      <label>
        <input type="radio" :value="1" v-model="remainingDownloadings"> 1
      </label>         
      <label>
        <input type="radio" :value="3" v-model="remainingDownloadings"> 3
      </label>                       
      <label>
        <input type="radio" :value="5" v-model="remainingDownloadings"> 5
      </label>   
      <label>
        <input type="radio" :value="9999" v-model="remainingDownloadings"> 不限
      </label> 
        <div class="action-row">
          <button
            type="button"
            class="flong-btn"
            :disabled="!selectedFile || isUploading"
            @click="handleTransfersUpload"
          >
            {{ isUploading ? '[ 传输中... ]' : '[ 提交文件 ]' }}
          </button>
          <a
            v-if="selectedFile && !isUploading"
            href="javascript:void(0)"
            class="clear-link"
            @click="handleClearFile"
          >
            清空选择
          </a>
        </div>
      </div>

      <p v-if="errorMsg" class="status-error">
        Error: {{ errorMsg }}
      </p>
    </div>

    <!-- 待传文件信息表（遵循无外框 + 1px实线表头 + 1px点线行间） -->
    <div v-if="selectedFile" class="section">
      <h2>02. 文件清单 (Metadata)</h2>
      <table class="ref-table">
        <thead>
          <tr>
            <th>字段 (Field)</th>
            <th>值 (Value)</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>文件名 (Name)</td>
            <td><code>{{ selectedFile.name }}</code></td>
          </tr>
          <tr>
            <td>体积 (Size)</td>
            <td><code>{{ formatBytes(selectedFile.size) }}</code></td>
          </tr>
          <tr>
            <td>类型 (MIME)</td>
            <td><code>{{ selectedFile.type || 'application/octet-stream' }}</code></td>
          </tr>
        </tbody>
      </table>
    </div>

    <!-- 上传成功回执 -->
    <div v-if="uploadResult" class="section">
      <h2>03. 提取凭证 (Pickup Receipt)</h2>
      <table class="ref-table">
        <thead>
          <tr>
            <th>凭证项</th>
            <th>详情</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>取件码 (Code)</td>
            <td><code class="pickup-code">{{ uploadResult.code }}</code></td>
          </tr>
          <tr>
            <td>已归档文件</td>
            <td><code>{{ uploadResult.originalName }}</code></td>
          </tr>
          <tr v-if="uploadResult.expiresAt">
            <td>过期时间 (Expires)</td>
            <td><code>{{ new Date(uploadResult.expiresAt).toLocaleString() }}</code></td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>

<style scoped>
/* 严格遵循 Flong 黑白纯文本档案规范，仅限当前组件作用域 */
.send-card {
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

.upload-control {
  margin: 12px 0;
}

.raw-file-input {
  font-family: Arial, sans-serif;
  font-size: 12px;
  color: #000000;
  margin-bottom: 10px;
  display: block;
}

.action-row {
  display: flex;
  align-items: center;
  gap: 14px;
}

/* 复古直角纯色按钮，无圆角、无阴影 */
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

/* 纯净无外框档案表格 */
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

/* 行内 code 不加灰底色块，仅靠等宽字体区分 */
code {
  font-family: Consolas, Menlo, Monaco, "Courier New", monospace;
  font-size: 12px;
  background: transparent;
  padding: 0;
}

.pickup-code {
  font-weight: bold;
  letter-spacing: 2px;
}
</style>