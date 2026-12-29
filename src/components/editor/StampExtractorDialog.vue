<template>
  <Teleport to="body">
    <Transition name="extract-modal">
      <div v-if="open" class="extract-overlay" @mousedown.self="closeDialog">
        <div class="extract-dialog" role="dialog" aria-modal="true" aria-labelledby="extract-dialog-title">
          <header class="extract-header">
            <div class="extract-heading">
              <div class="extract-mark"><ScanSearch :size="21" :stroke-width="1.9" /></div>
              <div>
                <h2 id="extract-dialog-title">提取印章</h2>
                <p>从图片中提取印章，直接加入当前工作台继续编辑</p>
              </div>
            </div>
            <button class="extract-close" type="button" aria-label="关闭提取印章" @click="closeDialog">
              <X :size="18" :stroke-width="1.9" />
            </button>
          </header>

          <div class="extract-body">
            <div class="preview-grid">
              <section class="preview-pane">
                <div class="pane-header">
                  <span>原始图片</span>
                  <span v-if="sourceName" class="pane-meta">{{ sourceName }}</span>
                </div>
                <div
                  class="preview-stage original-stage"
                  :class="{ dragging: isDragging, empty: !sourceUrl }"
                  @dragover.prevent="isDragging = true"
                  @dragleave.prevent="isDragging = false"
                  @drop.prevent="handleDrop"
                >
                  <div v-if="!sourceUrl" class="upload-drop" @click="openFilePicker">
                    <div class="upload-icon"><Upload :size="25" :stroke-width="1.7" /></div>
                    <strong>点击或拖拽上传图片</strong>
                    <span>支持 JPG / PNG / WebP，建议使用浅色背景、印章轮廓清晰的图片</span>
                    <button class="upload-button" type="button" @click.stop="openFilePicker">选择图片</button>
                  </div>
                  <template v-else>
                    <img :src="sourceUrl" alt="原始图片预览" />
                    <button class="replace-button" type="button" @click.stop="openFilePicker">
                      <RefreshCw :size="13" :stroke-width="1.9" />
                      <span>更换图片</span>
                    </button>
                  </template>
                </div>
              </section>

              <section class="preview-pane">
                <div class="pane-header">
                  <span>提取结果</span>
                  <span v-if="selectedCandidate" class="pane-meta">
                    {{ selectedCandidate.width }} × {{ selectedCandidate.height }} px
                  </span>
                </div>
                <div class="preview-stage result-stage">
                  <div v-if="extracting" class="stage-message">
                    <LoaderCircle class="spin" :size="24" :stroke-width="1.8" />
                    <strong>正在识别印章...</strong>
                    <span>正在分析颜色与轮廓，请稍候</span>
                  </div>
                  <div v-else-if="selectedCandidate" class="result-preview">
                    <img :src="selectedCandidate.dataUrl" alt="提取出的印章" />
                  </div>
                  <div v-else class="stage-message">
                    <ScanSearch v-if="!errorMessage" :size="26" :stroke-width="1.6" />
                    <CircleAlert v-else :size="25" :stroke-width="1.7" />
                    <strong>{{ errorMessage ? '未找到可提取的印章' : '等待提取' }}</strong>
                    <span>{{ errorMessage || '上传图片后会自动识别红色或蓝色印章' }}</span>
                  </div>
                </div>
                <div v-if="candidates.length > 1" class="candidate-strip">
                  <span class="candidate-label">检测到 {{ candidates.length }} 个区域</span>
                  <button
                    v-for="(candidate, index) in candidates"
                    :key="candidate.dataUrl"
                    type="button"
                    class="candidate-thumb"
                    :class="{ active: selectedIndex === index }"
                    :title="`选择候选印章 ${index + 1}`"
                    @click="selectedIndex = index"
                  >
                    <img :src="candidate.dataUrl" alt="" />
                  </button>
                </div>
              </section>
            </div>

            <div class="extract-controls">
              <section class="control-card">
                <div class="control-title">
                  <ScanSearch :size="15" :stroke-width="1.9" />
                  <span>识别设置</span>
                  <em v-if="resolvedSource">
                    已识别为{{ resolvedSource === 'red' ? '红色' : '蓝色' }}印章
                  </em>
                </div>
                <label class="control-row">
                  <span>印章原色</span>
                  <select v-model="sourceColor">
                    <option value="auto">自动识别</option>
                    <option value="red">红色印章</option>
                    <option value="blue">蓝色印章</option>
                  </select>
                </label>
                <label class="control-row">
                  <span>颜色容差</span>
                  <div class="range-wrap">
                    <input v-model.number="tolerance" type="range" min="10" max="45" step="1" />
                    <em>{{ tolerance }}°</em>
                  </div>
                </label>
                <label class="control-row">
                  <span>裁切留白</span>
                  <div class="range-wrap">
                    <input v-model.number="padding" type="range" min="0" max="16" step="1" />
                    <em>{{ padding }}%</em>
                  </div>
                </label>
              </section>

              <section class="control-card">
                <div class="control-title">
                  <Sparkles :size="15" :stroke-width="1.9" />
                  <span>输出设置</span>
                </div>
                <div class="control-row">
                  <span>颜色处理</span>
                  <div class="color-mode-switch">
                    <button type="button" :class="{ active: preserveColor }" @click="setColorMode(true)">保留原色</button>
                    <button type="button" :class="{ active: !preserveColor }" @click="setColorMode(false)">统一着色</button>
                  </div>
                </div>
                <div v-if="preserveColor" class="control-row">
                  <span>原图采样</span>
                  <div class="sampled-color">
                    <i :style="{ backgroundColor: sampledColor }"></i>
                    <code>{{ sampledColor.toUpperCase() }}</code>
                    <small>自动匹配原图主色</small>
                  </div>
                </div>
                <label v-else class="control-row">
                  <span>提取颜色</span>
                  <div class="color-control">
                    <input v-model="outputColor" type="color" aria-label="提取结果颜色" />
                    <code>{{ outputColor.toUpperCase() }}</code>
                    <button type="button" @click="useCurrentStampColor">用当前印章色</button>
                  </div>
                </label>
                <label class="check-row">
                  <input v-model="replaceCurrent" type="checkbox" />
                  <span>
                    <strong>替换当前印章并继续编辑</strong>
                    <small>清空当前文字、图形与效果，仅保留提取图像；可在右侧继续调整大小、位置与旋转</small>
                  </span>
                </label>
              </section>
            </div>
          </div>

          <footer class="extract-footer">
            <div class="privacy-hint">
              <ShieldCheck :size="15" :stroke-width="1.8" />
              <span>处理在本地浏览器完成，图片不会上传服务器</span>
            </div>
            <div class="footer-actions">
              <button class="btn-secondary" type="button" @click="closeDialog">取消</button>
              <button
                class="btn-primary"
                type="button"
                :disabled="!selectedCandidate || extracting"
                @click="applyResult"
              >
                <Check :size="16" :stroke-width="2" />
                <span>{{ replaceCurrent ? '替换并继续编辑' : '添加为图片图层' }}</span>
              </button>
            </div>
          </footer>

          <input
            ref="fileInput"
            class="hidden-input"
            type="file"
            accept="image/png,image/jpeg,image/webp,image/bmp,image/gif"
            @change="handleFileChange"
          />
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<script setup lang="ts">
import { computed, nextTick, onMounted, onUnmounted, ref, watch } from 'vue'
import {
  Check,
  CircleAlert,
  LoaderCircle,
  RefreshCw,
  ScanSearch,
  ShieldCheck,
  Sparkles,
  Upload,
  X
} from 'lucide-vue-next'
import {
  extractStampsFromImage,
  loadImageFromFile,
  type ExtractSourceColor,
  type ExtractedStamp
} from '../../utils/extractStamp'

const props = defineProps<{
  open: boolean
  currentPrimaryColor: string
}>()

const emit = defineEmits<{
  (e: 'update:open', value: boolean): void
  (e: 'apply', payload: {
    dataUrl: string
    width: number
    height: number
    color: string
    replaceCurrent: boolean
  }): void
}>()

const fileInput = ref<HTMLInputElement | null>(null)
const sourceUrl = ref('')
const sourceName = ref('')
const sourceImage = ref<HTMLImageElement | null>(null)
const sourceWidth = ref(0)
const sourceHeight = ref(0)
const sourceColor = ref<ExtractSourceColor>('auto')
const tolerance = ref(25)
const padding = ref(4)
const outputColor = ref('#B53B2B')
const sampledColor = ref('#B53B2B')
const preserveColor = ref(true)
const replaceCurrent = ref(true)
const extracting = ref(false)
const errorMessage = ref('')
const isDragging = ref(false)
const candidates = ref<ExtractedStamp[]>([])
const selectedIndex = ref(0)
const resolvedSource = ref<'red' | 'blue' | null>(null)

let extractionTimer: number | undefined
let extractionToken = 0

const selectedCandidate = computed(() => candidates.value[selectedIndex.value] || null)

const normalizeHexColor = (value: string) => {
  return /^#[0-9a-f]{6}$/i.test(value || '') ? value : '#B53B2B'
}

const resetState = () => {
  if (sourceUrl.value) {
    URL.revokeObjectURL(sourceUrl.value)
  }
  if (extractionTimer) {
    window.clearTimeout(extractionTimer)
    extractionTimer = undefined
  }
  extractionToken++
  sourceUrl.value = ''
  sourceName.value = ''
  sourceImage.value = null
  sourceWidth.value = 0
  sourceHeight.value = 0
  sourceColor.value = 'auto'
  tolerance.value = 25
  padding.value = 4
  sampledColor.value = '#B53B2B'
  preserveColor.value = true
  replaceCurrent.value = true
  extracting.value = false
  errorMessage.value = ''
  isDragging.value = false
  candidates.value = []
  selectedIndex.value = 0
  resolvedSource.value = null
}

const closeDialog = () => {
  if (extracting.value) return
  emit('update:open', false)
}

const openFilePicker = () => {
  fileInput.value?.click()
}

const runExtraction = async () => {
  if (!sourceImage.value) return
  const token = ++extractionToken
  extracting.value = true
  errorMessage.value = ''
  await new Promise<void>((resolve) => window.setTimeout(resolve, 30))
  if (token !== extractionToken) return

  try {
    const result = extractStampsFromImage(sourceImage.value, {
      sourceColor: sourceColor.value,
      targetColor: outputColor.value,
      preserveColor: preserveColor.value,
      tolerance: tolerance.value,
      padding: padding.value
    })
    if (token !== extractionToken) return
    candidates.value = result.stamps
    selectedIndex.value = 0
    resolvedSource.value = result.resolvedSource
    if (result.sampledColor) {
      sampledColor.value = result.sampledColor
      if (preserveColor.value) {
        outputColor.value = result.sampledColor
      }
    }
    if (result.stamps.length === 0) {
      errorMessage.value = result.resolvedSource
        ? '未检测到符合条件的印章，请提高颜色容差或切换印章原色后重试。'
        : '图片中没有识别到红色或蓝色印章，请切换印章原色后重试。'
    }
  } catch (error) {
    if (token !== extractionToken) return
    candidates.value = []
    errorMessage.value = error instanceof Error ? error.message : '提取失败，请更换图片后重试。'
  } finally {
    if (token === extractionToken) {
      extracting.value = false
    }
  }
}

const scheduleExtraction = (delay = 180) => {
  if (!sourceImage.value) return
  if (extractionTimer) {
    window.clearTimeout(extractionTimer)
  }
  extractionTimer = window.setTimeout(() => {
    extractionTimer = undefined
    void runExtraction()
  }, delay)
}

const handleFile = async (file: File) => {
  if (!file.type.startsWith('image/')) {
    errorMessage.value = '请选择 JPG、PNG、WebP 等图片文件。'
    return
  }
  if (sourceUrl.value) {
    URL.revokeObjectURL(sourceUrl.value)
  }
  sourceUrl.value = URL.createObjectURL(file)
  sourceName.value = file.name
  candidates.value = []
  selectedIndex.value = 0
  errorMessage.value = ''
  resolvedSource.value = null

  try {
    const image = await loadImageFromFile(file)
    sourceImage.value = image
    sourceWidth.value = image.naturalWidth
    sourceHeight.value = image.naturalHeight
    await nextTick()
    await runExtraction()
  } catch (error) {
    sourceImage.value = null
    candidates.value = []
    errorMessage.value = error instanceof Error ? error.message : '图片加载失败，请更换图片后重试。'
  }
}

const handleFileChange = (event: Event) => {
  const input = event.target as HTMLInputElement
  const file = input.files?.[0]
  if (file) {
    void handleFile(file)
  }
  input.value = ''
}

const handleDrop = (event: DragEvent) => {
  isDragging.value = false
  const file = event.dataTransfer?.files?.[0]
  if (file) {
    void handleFile(file)
  }
}

const useCurrentStampColor = () => {
  preserveColor.value = false
  outputColor.value = normalizeHexColor(props.currentPrimaryColor)
}

const setColorMode = (preserve: boolean) => {
  if (preserveColor.value === preserve) return
  preserveColor.value = preserve
  if (preserve) {
    outputColor.value = normalizeHexColor(sampledColor.value)
  } else {
    outputColor.value = normalizeHexColor(sampledColor.value || props.currentPrimaryColor)
  }
}

const applyResult = () => {
  if (!selectedCandidate.value || extracting.value) return
  emit('apply', {
    dataUrl: selectedCandidate.value.dataUrl,
    width: selectedCandidate.value.width,
    height: selectedCandidate.value.height,
    color: normalizeHexColor(preserveColor.value ? sampledColor.value : outputColor.value),
    replaceCurrent: replaceCurrent.value
  })
  emit('update:open', false)
}

const handleKeydown = (event: KeyboardEvent) => {
  if (event.key === 'Escape' && props.open) {
    closeDialog()
  }
}

watch(
  () => props.open,
  (open) => {
    if (open) {
      resetState()
      outputColor.value = normalizeHexColor(props.currentPrimaryColor)
    }
  }
)

watch([sourceColor, tolerance, padding, preserveColor], () => {
  if (props.open && sourceImage.value) {
    scheduleExtraction()
  }
})

watch(outputColor, () => {
  if (props.open && sourceImage.value && !preserveColor.value) {
    scheduleExtraction()
  }
})

watch(
  () => props.currentPrimaryColor,
  (color) => {
    if (props.open && !sourceImage.value) {
      outputColor.value = normalizeHexColor(color)
    }
  }
)

onMounted(() => {
  window.addEventListener('keydown', handleKeydown)
})

onUnmounted(() => {
  window.removeEventListener('keydown', handleKeydown)
  if (sourceUrl.value) {
    URL.revokeObjectURL(sourceUrl.value)
  }
  if (extractionTimer) {
    window.clearTimeout(extractionTimer)
  }
})
</script>

<style scoped>
.extract-overlay {
  position: fixed;
  inset: 0;
  z-index: 2200;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 24px;
  background: rgba(15, 18, 22, 0.72);
  backdrop-filter: blur(6px);
  box-sizing: border-box;
}

.extract-dialog {
  width: min(1040px, 100%);
  max-height: calc(100vh - 48px);
  display: flex;
  flex-direction: column;
  overflow: hidden;
  border-radius: 20px;
  border: 1px solid rgba(255, 255, 255, 0.12);
  background: #fbfaf7;
  color: #1d2025;
  font-family: "Noto Sans SC", "Microsoft YaHei", system-ui, sans-serif;
  box-shadow: 0 34px 90px rgba(0, 0, 0, 0.38), 0 10px 24px rgba(0, 0, 0, 0.18);
  transition: transform 0.24s cubic-bezier(0.2, 0.8, 0.2, 1);
}

.extract-header {
  min-height: 76px;
  padding: 0 24px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 18px;
  background: #171a1f;
  color: #f4f1ea;
  flex-shrink: 0;
}

.extract-heading {
  display: flex;
  align-items: center;
  gap: 12px;
  min-width: 0;
}

.extract-mark {
  width: 40px;
  height: 40px;
  flex-shrink: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 10px;
  background: #b53b2b;
  color: #fff8f2;
  box-shadow: 0 8px 22px rgba(181, 59, 43, 0.3);
}

.extract-heading h2 {
  margin: 0;
  font-size: 17px;
  font-weight: 600;
  line-height: 1.3;
  color: #faf6ef;
}

.extract-heading p {
  margin: 4px 0 0;
  font-size: 11px;
  color: #9299a5;
}

.extract-close {
  width: 34px;
  height: 34px;
  padding: 0;
  border: 0;
  border-radius: 9px;
  background: rgba(255, 255, 255, 0.08);
  color: #d4d9e1;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: background-color 0.18s ease, color 0.18s ease, transform 0.18s ease;
}

.extract-close:hover {
  background: rgba(255, 255, 255, 0.15);
  color: #ffffff;
  transform: rotate(90deg);
}

.extract-body {
  padding: 22px 24px 20px;
  display: flex;
  flex-direction: column;
  gap: 18px;
  overflow-y: auto;
  scrollbar-width: thin;
  scrollbar-color: #d8d1c6 transparent;
}

.extract-body::-webkit-scrollbar {
  width: 6px;
}

.extract-body::-webkit-scrollbar-thumb {
  background: #d8d1c6;
  border-radius: 999px;
}

.preview-grid {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
  gap: 16px;
}

.preview-pane {
  min-width: 0;
}

.pane-header {
  margin-bottom: 8px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  font-size: 12px;
  font-weight: 700;
  color: #1d2025;
}

.pane-meta {
  max-width: 65%;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-family: "IBM Plex Mono", Consolas, monospace;
  font-size: 10px;
  font-weight: 500;
  color: #8b9098;
}

.preview-stage {
  position: relative;
  height: 322px;
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
  border: 1px solid #e5dfd4;
  border-radius: 12px;
}

.original-stage {
  background: #f1eee8;
  transition: border-color 0.18s ease, background-color 0.18s ease, box-shadow 0.18s ease;
}

.original-stage.dragging {
  border-color: #b53b2b;
  background: #f9ece7;
  box-shadow: inset 0 0 0 2px rgba(181, 59, 43, 0.14);
}

.original-stage.empty {
  border-style: dashed;
}

.original-stage img {
  display: block;
  max-width: 100%;
  max-height: 100%;
  object-fit: contain;
}

.result-stage {
  background-color: #fcfaf6;
  background-image:
    linear-gradient(45deg, #eeeae1 25%, transparent 25%),
    linear-gradient(-45deg, #eeeae1 25%, transparent 25%),
    linear-gradient(45deg, transparent 75%, #eeeae1 75%),
    linear-gradient(-45deg, transparent 75%, #eeeae1 75%);
  background-size: 20px 20px;
  background-position: 0 0, 0 10px, 10px -10px, -10px 0;
}

.result-preview {
  width: 100%;
  height: 100%;
  padding: 16px;
  display: flex;
  align-items: center;
  justify-content: center;
  box-sizing: border-box;
}

.result-preview img {
  display: block;
  max-width: 100%;
  max-height: 100%;
  object-fit: contain;
  filter: drop-shadow(0 6px 14px rgba(29, 32, 37, 0.08));
}

.upload-drop {
  width: 100%;
  height: 100%;
  padding: 28px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 10px;
  text-align: center;
  box-sizing: border-box;
  cursor: pointer;
}

.upload-icon {
  width: 54px;
  height: 54px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 16px;
  background: #f7e8e3;
  color: #b53b2b;
  transition: transform 0.2s cubic-bezier(0.2, 0.8, 0.2, 1), background-color 0.2s ease;
}

.upload-drop:hover .upload-icon {
  transform: translateY(-3px);
  background: #f2dcd6;
}

.upload-drop strong {
  font-size: 14px;
  font-weight: 600;
  color: #1d2025;
}

.upload-drop > span {
  max-width: 320px;
  font-size: 11px;
  line-height: 1.65;
  color: #8b9098;
}

.upload-button {
  height: 34px;
  margin-top: 4px;
  padding: 0 16px;
  border: 1px solid #d4ccc0;
  border-radius: 8px;
  background: #ffffff;
  color: #1d2025;
  font-family: inherit;
  font-size: 12px;
  font-weight: 500;
  cursor: pointer;
  transition: border-color 0.18s ease, color 0.18s ease, transform 0.18s ease;
}

.upload-button:hover {
  border-color: #b53b2b;
  color: #8f2b1f;
  transform: translateY(-1px);
}

.replace-button {
  position: absolute;
  top: 10px;
  right: 10px;
  height: 30px;
  padding: 0 10px;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  border: 1px solid rgba(255, 255, 255, 0.14);
  border-radius: 8px;
  background: rgba(29, 32, 37, 0.82);
  color: #f8f4ec;
  font-family: inherit;
  font-size: 10.5px;
  cursor: pointer;
  backdrop-filter: blur(8px);
  transition: background-color 0.18s ease, transform 0.18s ease;
}

.replace-button:hover {
  background: rgba(29, 32, 37, 0.94);
  transform: translateY(-1px);
}

.stage-message {
  max-width: 300px;
  padding: 0 20px;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  text-align: center;
  color: #8b9098;
}

.stage-message strong {
  font-size: 13px;
  font-weight: 600;
  color: #505762;
}

.stage-message span {
  font-size: 11px;
  line-height: 1.6;
  color: #8b9098;
}

.spin {
  animation: extractSpin 0.9s linear infinite;
}

.candidate-strip {
  margin-top: 8px;
  display: flex;
  align-items: center;
  gap: 7px;
  overflow-x: auto;
  scrollbar-width: thin;
}

.candidate-label {
  flex-shrink: 0;
  margin-right: 2px;
  font-size: 10.5px;
  color: #8b9098;
}

.candidate-thumb {
  width: 46px;
  height: 46px;
  padding: 4px;
  flex-shrink: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  border: 1px solid #e5dfd4;
  border-radius: 8px;
  background: #ffffff;
  cursor: pointer;
  transition: border-color 0.18s ease, box-shadow 0.18s ease, transform 0.18s ease;
}

.candidate-thumb:hover {
  border-color: #cf8f83;
  transform: translateY(-1px);
}

.candidate-thumb.active {
  border-color: #b53b2b;
  box-shadow: 0 0 0 2px rgba(181, 59, 43, 0.14);
}

.candidate-thumb img {
  display: block;
  max-width: 100%;
  max-height: 100%;
  object-fit: contain;
}

.extract-controls {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
  gap: 16px;
}

.control-card {
  padding: 15px 16px;
  display: flex;
  flex-direction: column;
  gap: 12px;
  border: 1px solid #e5dfd4;
  border-radius: 12px;
  background: #ffffff;
  box-shadow: 0 1px 2px rgba(29, 32, 37, 0.03);
}

.control-title {
  display: flex;
  align-items: center;
  gap: 7px;
  font-size: 12.5px;
  font-weight: 700;
  color: #1d2025;
}

.control-title > :deep(svg) {
  color: #b53b2b;
}

.control-title em {
  margin-left: auto;
  padding: 2px 7px;
  border-radius: 999px;
  background: #e7f2ec;
  color: #2f7d5b;
  font-size: 9.5px;
  font-style: normal;
  font-weight: 500;
  white-space: nowrap;
}

.control-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 14px;
  font-size: 12px;
  color: #505762;
}

.control-row > span {
  flex-shrink: 0;
}

.control-row select {
  width: 152px;
  height: 34px;
  padding: 0 10px;
  border: 1px solid #e5dfd4;
  border-radius: 8px;
  background: #ffffff;
  color: #1d2025;
  font-family: inherit;
  font-size: 12px;
  outline: none;
  box-sizing: border-box;
  transition: border-color 0.18s ease, box-shadow 0.18s ease;
}

.control-row select:focus {
  border-color: #b53b2b;
  box-shadow: 0 0 0 3px rgba(181, 59, 43, 0.1);
}

.range-wrap {
  flex: 1;
  display: flex;
  align-items: center;
  gap: 8px;
  justify-content: flex-end;
}

.range-wrap input[type="range"] {
  flex: 1;
  max-width: 148px;
  height: 4px;
  accent-color: #b53b2b;
  cursor: pointer;
}

.range-wrap em {
  min-width: 38px;
  text-align: right;
  font-family: "IBM Plex Mono", Consolas, monospace;
  font-size: 10.5px;
  font-style: normal;
  color: #8b9098;
}

.color-mode-switch {
  display: inline-flex;
  align-items: center;
  gap: 2px;
  padding: 2px;
  border-radius: 8px;
  background: #efebe3;
}

.color-mode-switch button {
  height: 28px;
  padding: 0 11px;
  border: 0;
  border-radius: 6px;
  background: transparent;
  color: #8b9098;
  font-family: inherit;
  font-size: 10.5px;
  font-weight: 500;
  cursor: pointer;
  transition: background-color 0.18s ease, color 0.18s ease, box-shadow 0.18s ease;
}

.color-mode-switch button:hover {
  color: #505762;
}

.color-mode-switch button.active {
  background: #ffffff;
  color: #8f2b1f;
  font-weight: 600;
  box-shadow: 0 1px 3px rgba(29, 32, 37, 0.08);
}

.sampled-color {
  display: flex;
  align-items: center;
  gap: 8px;
}

.sampled-color i {
  width: 24px;
  height: 24px;
  flex-shrink: 0;
  border: 1px solid #e5dfd4;
  border-radius: 6px;
  box-shadow: inset 0 0 0 1px rgba(255, 255, 255, 0.25);
}

.sampled-color code {
  font-family: "IBM Plex Mono", Consolas, monospace;
  font-size: 10.5px;
  color: #505762;
}

.sampled-color small {
  font-size: 9.5px;
  color: #8b9098;
  white-space: nowrap;
}

.color-control {
  display: flex;
  align-items: center;
  gap: 8px;
}

.color-control input[type="color"] {
  width: 40px;
  height: 30px;
  padding: 2px;
  border: 1px solid #e5dfd4;
  border-radius: 7px;
  background: #ffffff;
  cursor: pointer;
}

.color-control code {
  font-family: "IBM Plex Mono", Consolas, monospace;
  font-size: 10.5px;
  color: #505762;
}

.color-control button {
  height: 30px;
  padding: 0 9px;
  border: 1px solid #e5dfd4;
  border-radius: 7px;
  background: #f7f5ef;
  color: #505762;
  font-family: inherit;
  font-size: 10px;
  cursor: pointer;
  white-space: nowrap;
  transition: border-color 0.18s ease, background-color 0.18s ease, color 0.18s ease;
}

.color-control button:hover {
  border-color: #b53b2b;
  background: #f7e8e3;
  color: #8f2b1f;
}

.check-row {
  display: flex;
  align-items: flex-start;
  gap: 9px;
  padding-top: 2px;
  cursor: pointer;
}

.check-row input[type="checkbox"] {
  margin: 2px 0 0;
  accent-color: #b53b2b;
  cursor: pointer;
}

.check-row > span {
  display: flex;
  flex-direction: column;
  gap: 3px;
}

.check-row strong {
  font-size: 11.5px;
  font-weight: 600;
  color: #1d2025;
}

.check-row small {
  font-size: 10px;
  line-height: 1.55;
  color: #8b9098;
}

.extract-footer {
  min-height: 68px;
  padding: 14px 24px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  border-top: 1px solid #e5dfd4;
  background: #f8f5ef;
  flex-shrink: 0;
  box-sizing: border-box;
}

.privacy-hint {
  display: flex;
  align-items: center;
  gap: 7px;
  font-size: 10.5px;
  color: #8b9098;
}

.privacy-hint :deep(svg) {
  color: #2f7d5b;
  flex-shrink: 0;
}

.footer-actions {
  display: flex;
  align-items: center;
  gap: 8px;
}

.btn-secondary,
.btn-primary {
  height: 38px;
  padding: 0 16px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 7px;
  border-radius: 8px;
  font-family: inherit;
  font-size: 12px;
  font-weight: 500;
  cursor: pointer;
  transition:
    transform 0.18s cubic-bezier(0.2, 0.8, 0.2, 1),
    background-color 0.18s ease,
    border-color 0.18s ease,
    box-shadow 0.18s ease,
    color 0.18s ease;
}

.btn-secondary {
  border: 1px solid #d4ccc0;
  background: #ffffff;
  color: #505762;
}

.btn-secondary:hover {
  border-color: #b8aea0;
  color: #1d2025;
  transform: translateY(-1px);
}

.btn-primary {
  border: 1px solid #b53b2b;
  background: #b53b2b;
  color: #fff8f2;
  font-weight: 600;
  box-shadow: 0 8px 20px rgba(181, 59, 43, 0.24);
}

.btn-primary:hover:not(:disabled) {
  background: #a23325;
  transform: translateY(-1px);
  box-shadow: 0 10px 24px rgba(181, 59, 43, 0.32);
}

.btn-primary:disabled {
  opacity: 0.42;
  cursor: not-allowed;
  box-shadow: none;
}

.btn-secondary:focus-visible,
.btn-primary:focus-visible,
.upload-button:focus-visible,
.extract-close:focus-visible,
.replace-button:focus-visible,
.candidate-thumb:focus-visible {
  outline: 2px solid #b53b2b;
  outline-offset: 2px;
}

.hidden-input {
  display: none;
}

.extract-modal-enter-active,
.extract-modal-leave-active {
  transition: opacity 0.2s ease;
}

.extract-modal-enter-active .extract-dialog,
.extract-modal-leave-active .extract-dialog {
  transition: transform 0.24s cubic-bezier(0.2, 0.8, 0.2, 1), opacity 0.2s ease;
}

.extract-modal-enter-from,
.extract-modal-leave-to {
  opacity: 0;
}

.extract-modal-enter-from .extract-dialog,
.extract-modal-leave-to .extract-dialog {
  opacity: 0;
  transform: translateY(14px) scale(0.98);
}

@keyframes extractSpin {
  to {
    transform: rotate(360deg);
  }
}

@media (max-width: 860px) {
  .extract-overlay {
    padding: 12px;
  }

  .extract-dialog {
    max-height: calc(100vh - 24px);
  }

  .preview-grid,
  .extract-controls {
    grid-template-columns: 1fr;
  }

  .preview-stage {
    height: 280px;
  }

  .extract-footer {
    flex-wrap: wrap;
  }
}

@media (prefers-reduced-motion: reduce) {
  .extract-dialog,
  .extract-modal-enter-active,
  .extract-modal-leave-active,
  .extract-modal-enter-active .extract-dialog,
  .extract-modal-leave-active .extract-dialog,
  .extract-close,
  .upload-icon,
  .btn-primary,
  .btn-secondary,
  .replace-button,
  .candidate-thumb {
    transition: none;
  }

  .spin {
    animation: none;
  }
}
</style>
