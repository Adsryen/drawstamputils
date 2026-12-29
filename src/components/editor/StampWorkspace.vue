<template>
  <!-- 导出格式弹窗 -->
  <div v-if="showFormatDialog" class="legal-dialog-overlay" @click.self="closeFormatDialog">
    <div class="legal-dialog">
      <h3>{{ t('stamp.exportFormat.title') }}</h3>
      <div class="legal-content">
        <p>{{ t('stamp.exportFormat.description') }}</p>
        <div class="format-options">
          <button
            v-for="format in exportFormats"
            :key="format.value"
            type="button"
            class="format-button"
            :class="{ active: selectedFormat === format.value }"
            @click="selectedFormat = format.value"
          >
            <span class="format-icon">
              <FileImage v-if="format.value === 'png'" :size="26" :stroke-width="1.8" />
              <Camera v-else-if="format.value === 'jpeg'" :size="26" :stroke-width="1.8" />
              <Ruler v-else :size="26" :stroke-width="1.8" />
            </span>
            <span class="format-name">{{ format.name }}</span>
            <span class="format-desc">{{ format.desc }}</span>
          </button>
        </div>
        <div v-if="selectedFormat === 'jpeg'" class="quality-setting">
          <label>{{ t('stamp.exportFormat.quality') }}: {{ jpegQuality }}%</label>
          <input
            type="range"
            v-model.number="jpegQuality"
            min="10"
            max="100"
            step="5"
            class="quality-slider"
          />
        </div>
        <div class="size-setting">
          <div class="size-setting-header">
            <label>{{ t('stamp.exportFormat.sizeTitle') }}</label>
            <button class="size-reset" type="button" @click="resetExportSize">
              {{ t('stamp.exportFormat.resetSize') }}
            </button>
          </div>
          <div class="ratio-setting">
            <label>{{ t('stamp.exportFormat.ratioTitle') }}</label>
            <div class="ratio-options">
              <button
                v-for="option in ratioOptions"
                :key="option.value"
                type="button"
                class="ratio-button"
                :class="{ active: selectedRatio === option.value }"
                @click="applyRatio(option.value)"
              >
                {{ option.label }}
              </button>
            </div>
            <p class="ratio-hint">{{ t('stamp.exportFormat.ratioHint') }}</p>
          </div>
          <div class="size-inputs">
            <div class="size-field">
              <span>{{ t('stamp.exportFormat.width') }} (px)</span>
              <input
                type="number"
                v-model.number="exportWidth"
                :min="MIN_EXPORT_SIZE"
                :max="MAX_EXPORT_SIZE"
                @input="handleWidthInput"
                @change="handleWidthInput"
              />
            </div>
            <div class="size-field">
              <span>{{ t('stamp.exportFormat.height') }} (px)</span>
              <input
                type="number"
                v-model.number="exportHeight"
                :min="MIN_EXPORT_SIZE"
                :max="MAX_EXPORT_SIZE"
                @input="handleHeightInput"
                @change="handleHeightInput"
              />
            </div>
          </div>
          <p class="size-hint">
            {{ t('stamp.exportFormat.sizeHint', { width: Math.round(defaultExportWidth) || 0, height: Math.round(defaultExportHeight) || 0 }) }}
          </p>
          <p class="size-hint">
            {{ t('stamp.exportFormat.sizeLimit', { min: MIN_EXPORT_SIZE, max: MAX_EXPORT_SIZE }) }}
          </p>
        </div>
      </div>
      <div class="dialog-buttons">
        <button @click="closeFormatDialog" class="cancel-button">{{ t('stamp.exportFormat.cancel') }}</button>
        <button @click="confirmExport" class="confirm-button">{{ t('stamp.exportFormat.export') }}</button>
      </div>
    </div>
  </div>

  <!-- 导出模板元信息弹窗 -->
  <div v-if="showTemplateMetaDialog" class="legal-dialog-overlay" @click.self="closeTemplateMetaDialog">
    <div class="legal-dialog">
      <h3>{{ t('homepage.canvas.exportTemplate') }}</h3>
      <div class="legal-content">
        <div class="meta-field">
          <label>{{ t('stamp.templateMeta.titlePrompt') }}</label>
          <input
            v-model="templateTitle"
            type="text"
            class="meta-input"
            :placeholder="t('stamp.templateMeta.titlePrompt')"
          />
        </div>
        <div class="meta-field">
          <label>{{ t('stamp.templateMeta.categoryPrompt') }}</label>
          <input
            v-model="templateCategories"
            type="text"
            class="meta-input"
            :placeholder="t('stamp.templateMeta.categoryPrompt')"
          />
        </div>
      </div>
      <div class="dialog-buttons">
        <button @click="closeTemplateMetaDialog" class="cancel-button">
          {{ t('stamp.exportFormat.cancel') }}
        </button>
        <button @click="confirmSaveTemplate" class="confirm-button">
          {{ t('stamp.exportFormat.export') }}
        </button>
      </div>
    </div>
  </div>

  <!-- 专业印章工作台 -->
  <div class="main-workspace">
    <header class="workbench-topbar" v-if="isDrawStampUtilsReady">
      <div class="topbar-brand">
        <div class="brand-mark"><span class="brand-glyph">印</span></div>
        <div class="brand-copy">
          <span class="brand-name">印匠</span>
          <span class="brand-latin">SEAL STUDIO</span>
        </div>
        <span class="topbar-divider"></span>
        <div class="doc-meta">
          <span class="doc-name">合同专用章</span>
          <span class="save-state" :class="draftStatus" :title="draftStatusTitle"><i></i>{{ draftStatusText }}</span>
        </div>
      </div>

      <div class="topbar-actions">
        <div class="add-menu-wrap">
          <button
            class="top-action top-action-primary"
            type="button"
            :aria-expanded="showAddMenu"
            aria-haspopup="menu"
            @click.stop="toggleAddMenu"
          >
            <Plus :size="16" :stroke-width="2" />
            <span>添加元素</span>
            <ChevronDown class="top-action-chevron" :class="{ rotated: showAddMenu }" :size="14" :stroke-width="2" />
          </button>
          <Transition name="menu-pop">
            <div v-if="showAddMenu" class="add-menu" role="menu" @click.stop>
              <div class="add-menu-title">添加到画布</div>
              <button
                v-for="item in addMenuItems"
                :key="item.key"
                class="add-menu-item"
                type="button"
                role="menuitem"
                @click="handleAddMenuItem(item.key)"
              >
                <span class="add-menu-icon"><component :is="item.icon" :size="15" :stroke-width="1.9" /></span>
                <span>{{ item.label }}</span>
              </button>
            </div>
          </Transition>
        </div>
        <button class="top-action top-action-ghost extract-action" type="button" @click="showExtractor = true">
          <ScanSearch :size="15" :stroke-width="1.9" />
          <span>提取印章</span>
        </button>
        <button class="top-action top-action-ghost" type="button" @click="triggerTemplateFileLoad">
          <FileInput :size="15" :stroke-width="1.9" />
          <span>导入模板</span>
        </button>
        <button class="top-action top-action-ghost" type="button" @click="saveCurrentAsTemplate">
          <FileOutput :size="15" :stroke-width="1.9" />
          <span>导出模板</span>
        </button>
        <span class="topbar-divider small"></span>
        <button
          class="top-action top-action-ghost icon-only"
          type="button"
          :title="t('homepage.canvas.resetStamp')"
          :aria-label="t('homepage.canvas.resetStamp')"
          @click="resetStamp"
        >
          <RotateCcw :size="16" :stroke-width="1.9" />
        </button>
        <button class="top-action top-action-light" type="button" @click="saveStampAsPNG">
          <Download :size="15" :stroke-width="2" />
          <span>下载印章</span>
        </button>
        <a
          class="top-action top-action-ghost github-link"
          href="https://github.com/Adsryen/drawstamputils"
          target="_blank"
          rel="noopener noreferrer"
          title="GitHub · Adsryen/drawstamputils"
          aria-label="打开 Adsryen/drawstamputils 仓库"
        >
          <Github :size="17" :stroke-width="1.9" />
        </a>
      </div>
    </header>

    <Transition name="draft-toast">
      <div v-if="showRestoreToast" class="draft-toast" role="status">
        <CircleCheck :size="17" :stroke-width="1.9" />
        <div>
          <strong>已恢复上次编辑内容</strong>
          <span>本次修改会自动保存为本地草稿</span>
        </div>
      </div>
    </Transition>

    <div class="stamp-draw-container">
      <ElementList
        v-if="isDrawStampUtilsReady"
        ref="elementListRef"
        :drawStampUtils="drawStampUtils"
        @selectElement="handleSelectElement"
        @update-config="handleElementListUpdate"
        @refresh="handleElementListRefresh"
        @open-add-menu="openAddMenu"
      />
      <div v-else class="side-panel-loading">
        <div class="loading-spinner"></div>
        <span>{{ t('common.loading') }}</span>
      </div>

      <div class="canvas-area">
        <div class="canvas-header">
          <div class="canvas-header-left">
            <ScanLine :size="15" :stroke-width="1.8" />
            <span class="canvas-header-title">画布预览</span>
            <i></i>
            <span class="canvas-header-hint">画布 01</span>
          </div>
          <div class="canvas-header-right">
            <div class="bg-menu-wrap">
              <button
                class="bg-trigger"
                type="button"
                :aria-expanded="showBackgroundMenu"
                aria-haspopup="menu"
                title="打开画布预览设置"
                @click.stop="showBackgroundMenu = !showBackgroundMenu"
              >
                <span
                  class="bg-trigger-swatch"
                  :class="{ checker: previewBackground === 'transparent' }"
                  :style="previewBackground === 'transparent' ? {} : { backgroundColor: previewBackground }"
                ></span>
                <span>预览设置</span>
                <ChevronDown :size="13" :stroke-width="1.9" />
              </button>
              <Transition name="menu-pop">
                <div v-if="showBackgroundMenu" class="bg-popover" role="menu" @click.stop>
                  <div class="bg-popover-head">
                    <span>预览设置</span>
                    <small>不影响导出透明度</small>
                  </div>
                  <div class="preview-grid-row">
                    <div class="preview-grid-copy">
                      <Grid2X2 :size="15" :stroke-width="1.8" />
                      <span>
                        <strong>网格线</strong>
                        <small>显示标尺虚线网格</small>
                      </span>
                    </div>
                    <button
                      class="preview-toggle"
                      :class="{ active: showCanvasGrid }"
                      type="button"
                      role="switch"
                      :aria-checked="showCanvasGrid"
                      :title="showCanvasGrid ? '隐藏预览网格虚线' : '显示预览网格虚线'"
                      @click="toggleCanvasGrid"
                    >
                      <span></span>
                    </button>
                  </div>
                  <div class="bg-section-label">预览底色</div>
                  <div class="bg-swatch-grid">
                    <button
                      type="button"
                      class="bg-swatch"
                      :class="{ active: previewBackground === 'transparent' }"
                      title="透明底"
                      @click="applyPreviewBackground('transparent')"
                    >
                      <span class="swatch-chip checker"></span>
                      <em>透明</em>
                    </button>
                    <button
                      v-for="preset in backgroundPresets"
                      :key="preset.color"
                      type="button"
                      class="bg-swatch"
                      :class="{ active: previewBackground.toLowerCase() === preset.color.toLowerCase() }"
                      :title="preset.label"
                      @click="applyPreviewBackground(preset.color)"
                    >
                      <span class="swatch-chip" :style="{ backgroundColor: preset.color }"></span>
                      <em>{{ preset.label }}</em>
                    </button>
                  </div>
                  <label class="bg-custom-row">
                    <span>自定义</span>
                    <input
                      type="color"
                      :value="customBackgroundColor"
                      aria-label="自定义画布预览底色"
                      @input="updateCustomBackground"
                    />
                    <code>{{ customBackgroundColor.toUpperCase() }}</code>
                  </label>
                </div>
              </Transition>
            </div>
            <span class="live-dot"></span>
            <span>实时预览</span>
          </div>
        </div>
        <div class="canvas-stage">
          <div class="canvas-wrapper" ref="canvasWrapper">
            <canvas
              ref="stampCanvas"
              width="600"
              height="600"
              :class="{ 'transparent-checker': previewBackground === 'transparent' }"
              :style="previewBackground === 'transparent' ? {} : { backgroundColor: previewBackground }"
            ></canvas>
          </div>
          <div class="canvas-hint">
            <MousePointer2 :size="13" :stroke-width="1.8" />
            <span>拖拽移动印章</span>
            <i></i>
            <ZoomIn :size="13" :stroke-width="1.8" />
            <span>Ctrl + 滚轮缩放</span>
          </div>
        </div>
        <input
          ref="templateFileInput"
          type="file"
          accept=".json"
          style="display: none"
          @change="loadTemplateFile"
        />
      </div>

      <PropertiesPanel
        v-if="isDrawStampUtilsReady"
        ref="propertiesPanelRef"
        :drawStampUtils="drawStampUtils"
        :selectedElement="selectedElement"
        :elementType="selectedElementType"
        :elementIndex="selectedElementIndex"
        @updateDrawStamp="updateDrawStamp"
      />
      <div v-else class="right-panel-loading">
        <div class="loading-spinner"></div>
        <span>{{ t('common.loading') }}</span>
      </div>
    </div>
    <StampExtractorDialog
      v-model:open="showExtractor"
      :current-primary-color="stampStore.state.config?.primaryColor || '#B53B2B'"
      @apply="handleExtractorApply"
    />
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted, nextTick, computed, watch, markRaw } from 'vue'
import { useI18n } from 'vue-i18n'
import { DrawStampUtils } from '../../DrawStampUtils'
import { getSystemFonts } from '../../utils/fontUtils'
import { InitDrawStampConfigsUtils } from '../../utils/InitDrawStampConfigsUtils'
import { IDrawStampConfig } from '../../DrawStampTypes'
import ElementList from './ElementList.vue'
import PropertiesPanel from './PropertiesPanel.vue'
import StampExtractorDialog from './StampExtractorDialog.vue'
import { useStampStore } from '../../stores/stampStore'
import {
  loadWorkbenchDraft,
  saveWorkbenchDraft,
  saveWorkbenchDraftSync,
  type WorkbenchDraft
} from '../../utils/draftStorage'
import {
  Building2,
  Stamp,
  CircleDot,
  Image as ImageIcon,
  Shapes,
  ArrowUpDown,
  ArrowLeftRight,
  FileInput,
  FileOutput,
  RotateCcw,
  Download,
  FileImage,
  Camera,
  Ruler,
  Plus,
  ChevronDown,
  ScanLine,
  MousePointer2,
  ZoomIn,
  Github,
  ScanSearch,
  CircleCheck,
  Grid2X2
} from 'lucide-vue-next'

const props = defineProps<{
  /** 传入的印章模板配置，用于初始化或联动 */
  modelValue?: IDrawStampConfig | null
}>()

const emit = defineEmits<{
  (e: 'update:modelValue', value: IDrawStampConfig): void
  (e: 'selectElement', payload: { id: string; type: string; index: number }): void
}>()

const { t } = useI18n()
const stampStore = useStampStore()

// 控制内部逻辑是否已就绪
const isDrawStampUtilsReady = ref(false)
const propertiesPanelRef = ref<InstanceType<typeof PropertiesPanel> | null>(null)
const elementListRef = ref<any | null>(null)

// 选中的元素
const selectedElement = ref<string>('')
const selectedElementType = ref<string>('')
const selectedElementIndex = ref<number>(-1)
const showAddMenu = ref(false)
const showExtractor = ref(false)
const showCanvasGrid = computed(() => stampStore.state.config?.ruler?.showDashLine ?? true)
const toggleCanvasGrid = () => {
  if (!drawStampUtils) return
  stampStore.updateConfig((config) => {
    config.ruler.showDashLine = !config.ruler.showDashLine
  })
  drawStamp()
}
const CANVAS_BG_STORAGE_KEY = 'drawstamp:canvas-preview-bg:v1'
const backgroundPresets = [
  { label: '白色', color: '#FFFFFF' },
  { label: '暖纸', color: '#FFFEFB' },
  { label: '浅灰', color: '#E7E5E0' },
  { label: '深墨', color: '#171A1F' }
]
const loadPreviewBackground = () => {
  try {
    const saved = localStorage.getItem(CANVAS_BG_STORAGE_KEY)
    if (saved === 'transparent' || /^#[0-9a-f]{6}$/i.test(saved || '')) {
      return saved as string
    }
  } catch {
    // Storage is optional for this preview-only preference.
  }
  return '#FFFEFB'
}
const previewBackground = ref(loadPreviewBackground())
const customBackgroundColor = ref(previewBackground.value === 'transparent' ? '#FFFFFF' : previewBackground.value)
const showBackgroundMenu = ref(false)

const savePreviewBackground = (color: string) => {
  try {
    localStorage.setItem(CANVAS_BG_STORAGE_KEY, color)
  } catch {
    // Ignore preview preference persistence failures.
  }
}

const applyPreviewBackground = (color: string) => {
  previewBackground.value = color
  if (color !== 'transparent') {
    customBackgroundColor.value = color
  }
  savePreviewBackground(color)
  showBackgroundMenu.value = false
}

const updateCustomBackground = (event: Event) => {
  const color = (event.target as HTMLInputElement).value
  customBackgroundColor.value = color
  previewBackground.value = color
  savePreviewBackground(color)
}

type DraftStatus = 'loading' | 'saving' | 'saved' | 'error'
const draftStatus = ref<DraftStatus>('loading')
const lastDraftSavedAt = ref<number | null>(null)
const showRestoreToast = ref(false)
let storageReady = false
let autosaveTimer: number | undefined
let restoreToastTimer: number | undefined

const draftStatusText = computed(() => {
  if (draftStatus.value === 'saving') return '本地草稿 · 正在保存…'
  if (draftStatus.value === 'error') return '本地草稿 · 保存失败'
  if (draftStatus.value === 'loading') return '本地草稿 · 读取中…'
  return '本地草稿 · 已保存'
})

const draftStatusTitle = computed(() => {
  if (!lastDraftSavedAt.value) return '编辑内容会自动保存在当前浏览器'
  return `上次保存：${new Date(lastDraftSavedAt.value).toLocaleString('zh-CN', { hour12: false })}`
})

const snapshotCurrentConfig = () => JSON.parse(JSON.stringify(stampStore.state.config)) as IDrawStampConfig

const persistDraft = async () => {
  if (!storageReady || !stampStore.state.config) return
  try {
    const draft = await saveWorkbenchDraft(snapshotCurrentConfig())
    lastDraftSavedAt.value = draft.savedAt
    draftStatus.value = 'saved'
  } catch (error) {
    console.error('保存本地草稿失败', error)
    draftStatus.value = 'error'
  }
}

const persistDraftSync = () => {
  if (!storageReady || !stampStore.state.config) return
  try {
    const draft = saveWorkbenchDraftSync(snapshotCurrentConfig())
    lastDraftSavedAt.value = draft.savedAt
    draftStatus.value = 'saved'
  } catch (error) {
    console.error('同步本地草稿失败', error)
    draftStatus.value = 'error'
  }
}

const handleBeforeUnload = () => {
  persistDraftSync()
}

const handleVisibilityChange = () => {
  if (document.hidden) {
    persistDraftSync()
  }
}

watch(
  () => stampStore.state.config,
  (config) => {
    if (!storageReady || !config) return
    draftStatus.value = 'saving'
    if (autosaveTimer) {
      window.clearTimeout(autosaveTimer)
    }
    autosaveTimer = window.setTimeout(() => {
      autosaveTimer = undefined
      void persistDraft()
    }, 350)
  },
  { deep: true }
)

// 处理元素选择（对外联动）
const handleSelectElement = (elementId: string, elementType: string, index: number) => {
  selectedElement.value = elementId
  selectedElementType.value = elementType
  selectedElementIndex.value = index
  emit('selectElement', { id: elementId, type: elementType, index })
}

// 处理元素列表配置更新
const handleElementListUpdate = () => {
  // 配置已通过 stampStore 更新，这里触发重新绘制
  drawStamp()
}

// 处理元素列表刷新
const handleElementListRefresh = () => {
  // 刷新绘制
  drawStamp()
}

// 顶部工具栏快速添加元素
const toolbarAddCompany = () => {
  elementListRef.value?.addCompanyItem?.()
}

const toolbarAddStampType = () => {
  elementListRef.value?.addStampTypeItem?.()
}

const toolbarAddInnerCircle = () => {
  elementListRef.value?.addInnerCircle?.()
}

const toolbarAddImage = () => {
  elementListRef.value?.addImage?.()
}

const toolbarAddSvg = () => {
  elementListRef.value?.triggerSvgUpload?.()
}

const toolbarAddHorizontalLine = () => {
  elementListRef.value?.addLine?.('horizontal')
}

const toolbarAddVerticalLine = () => {
  elementListRef.value?.addLine?.('vertical')
}

const addMenuItems = computed(() => [
  { key: 'company', label: t('elementList.buttons.addCompany'), icon: markRaw(Building2) },
  { key: 'stampType', label: t('elementList.buttons.addStampType'), icon: markRaw(Stamp) },
  { key: 'innerCircle', label: t('elementList.buttons.addInnerCircle'), icon: markRaw(CircleDot) },
  { key: 'image', label: t('elementList.buttons.addImage'), icon: markRaw(ImageIcon) },
  { key: 'svg', label: t('elementList.buttons.uploadSvg'), icon: markRaw(Shapes) },
  { key: 'horizontal', label: t('elementList.buttons.addHorizontalLine'), icon: markRaw(ArrowLeftRight) },
  { key: 'vertical', label: t('elementList.buttons.addVerticalLine'), icon: markRaw(ArrowUpDown) }
])

const toggleAddMenu = () => {
  showAddMenu.value = !showAddMenu.value
}

const openAddMenu = () => {
  showAddMenu.value = true
}

const closeAddMenu = () => {
  showAddMenu.value = false
}

const handleAddMenuItem = (key: string) => {
  const actions: Record<string, () => void> = {
    company: toolbarAddCompany,
    stampType: toolbarAddStampType,
    innerCircle: toolbarAddInnerCircle,
    image: toolbarAddImage,
    svg: toolbarAddSvg,
    horizontal: toolbarAddHorizontalLine,
    vertical: toolbarAddVerticalLine
  }
  actions[key]?.()
  closeAddMenu()
}

const handleGlobalPointerDown = (event: PointerEvent) => {
  const target = event.target as Element | null
  if (showAddMenu.value && !target?.closest('.add-menu-wrap')) {
    closeAddMenu()
  }
  if (showBackgroundMenu.value && !target?.closest('.bg-menu-wrap')) {
    showBackgroundMenu.value = false
  }
}

const handleGlobalKeydown = (event: KeyboardEvent) => {
  if (event.key === 'Escape') {
    closeAddMenu()
    showBackgroundMenu.value = false
  }
}

const stampCanvas = ref<any | null>(null)
const canvasWrapper = ref<HTMLElement | null>(null)
let canvasResizeObserver: ResizeObserver | null = null
const templateFileInput = ref<HTMLInputElement | null>(null)
const MM_PER_PIXEL = 10 // 毫米换算像素
const isDraggable = ref(true) // 画布内默认支持直接拖动印章
const showFormatDialog = ref(false)
const selectedFormat = ref<'png' | 'jpeg' | 'svg'>('png')
const jpegQuality = ref(92)
const MIN_EXPORT_SIZE = 100
const MAX_EXPORT_SIZE = 4096
const defaultExportWidth = ref(0)
const defaultExportHeight = ref(0)
const exportWidth = ref(0)
const exportHeight = ref(0)
const selectedRatio = ref<'original' | 'square' | '4:3' | '16:9' | 'custom'>('original')

// 导出模板元信息弹窗状态
const showTemplateMetaDialog = ref(false)
const templateTitle = ref('')
const templateCategories = ref('')
const pendingTemplateConfig = ref<IDrawStampConfig | null>(null)

const exportFormats = computed(() => [
  { value: 'png' as const, name: 'PNG', desc: t('stamp.exportFormat.pngDesc') },
  { value: 'jpeg' as const, name: 'JPEG', desc: t('stamp.exportFormat.jpegDesc') },
  { value: 'svg' as const, name: 'SVG', desc: t('stamp.exportFormat.svgDesc') }
])

const ratioOptions = computed(() => [
  { value: 'original' as const, label: t('stamp.exportFormat.ratioOriginal') },
  { value: 'square' as const, label: t('stamp.exportFormat.ratioSquare') },
  { value: '4:3' as const, label: '4 : 3' },
  { value: '16:9' as const, label: '16 : 9' },
  { value: 'custom' as const, label: t('stamp.exportFormat.ratioCustom') }
])

const getRatioValue = (ratio: 'original' | 'square' | '4:3' | '16:9'): number => {
  if (ratio === 'square') return 1
  if (ratio === '4:3') return 4 / 3
  if (ratio === '16:9') return 16 / 9
  const baseWidth = Math.max(defaultExportWidth.value || MIN_EXPORT_SIZE, MIN_EXPORT_SIZE)
  const baseHeight = Math.max(defaultExportHeight.value || MIN_EXPORT_SIZE, MIN_EXPORT_SIZE)
  return baseWidth / baseHeight
}

const clampExportSize = (value: number, fallback: number) => {
  if (!value || Number.isNaN(value)) return fallback
  return Math.min(Math.max(value, MIN_EXPORT_SIZE), MAX_EXPORT_SIZE)
}

const applyRatio = (ratio: 'original' | 'square' | '4:3' | '16:9' | 'custom') => {
  selectedRatio.value = ratio
  if (ratio === 'custom') {
    return
  }
  const baseWidth = clampExportSize(defaultExportWidth.value, MIN_EXPORT_SIZE)
  const ratioValue = getRatioValue(ratio)
  exportWidth.value = Math.round(baseWidth)
  exportHeight.value = Math.round(baseWidth / ratioValue)
  exportHeight.value = clampExportSize(exportHeight.value, MIN_EXPORT_SIZE)
}

const resetExportSize = () => {
  applyRatio('original')
}

const handleWidthInput = () => {
  const fallback = Math.round(defaultExportWidth.value) || MIN_EXPORT_SIZE
  exportWidth.value = clampExportSize(exportWidth.value, fallback)
  if (selectedRatio.value !== 'custom') {
    const ratioValue = getRatioValue(selectedRatio.value)
    exportHeight.value = Math.round(exportWidth.value / ratioValue)
    exportHeight.value = clampExportSize(exportHeight.value, Math.round(defaultExportHeight.value) || MIN_EXPORT_SIZE)
  }
}

const handleHeightInput = () => {
  const fallback = Math.round(defaultExportHeight.value) || MIN_EXPORT_SIZE
  exportHeight.value = clampExportSize(exportHeight.value, fallback)
  if (selectedRatio.value !== 'custom') {
    const ratioValue = getRatioValue(selectedRatio.value)
    exportWidth.value = Math.round(exportHeight.value * ratioValue)
    exportWidth.value = clampExportSize(exportWidth.value, Math.round(defaultExportWidth.value) || MIN_EXPORT_SIZE)
  }
}

// 绘制工具
let drawStampUtils: DrawStampUtils
// 标记当前是否为父组件驱动的配置同步，避免 v-model 循环更新
let isUpdatingFromParent = false

// 获取所有文字路径（公司名称、编码和印章类型）
let allTextPaths: any[] = []
let companyTextPaths: any[] = []
let codeTextPaths: any[] = []
let stampTypeTextPaths: any[] = []
let taxNumberTextPaths: any[] = []

// 初始化绘制印章参数
const initDrawStampUtils = (restoredConfig?: IDrawStampConfig | null) => {
  drawStampUtils = new DrawStampUtils(stampCanvas.value, MM_PER_PIXEL)
  drawStampUtils.setOnOffsetChange((offsetX, offsetY) => {
    const activeConfig = stampStore.state.config
    if (activeConfig) {
      activeConfig.offsetX = offsetX
      activeConfig.offsetY = offsetY
      syncConfigToParent()
    }
  })

  if (restoredConfig) {
    const initialConfig = JSON.parse(JSON.stringify(restoredConfig)) as IDrawStampConfig
    drawStampUtils.setDrawConfigs(initialConfig)
    stampStore.setConfig(initialConfig)
    return
  }

  // 如果父组件传入了模板配置，优先使用该配置初始化
  if (props.modelValue) {
    const initialConfig = JSON.parse(JSON.stringify(props.modelValue)) as IDrawStampConfig
    drawStampUtils.setDrawConfigs(initialConfig)
    stampStore.setConfig(initialConfig)
  } else {
    stampStore.setConfig(drawStampUtils.getDrawConfigs())
  }
}

const syncConfigToParent = () => {
  if (!drawStampUtils || isUpdatingFromParent) return
  const currentConfig = drawStampUtils.getDrawConfigs()
  emit('update:modelValue', currentConfig)
}

const drawStamp = (refreshSecurityPattern: boolean = false, refreshOld: boolean = false, refreshRoughEdge: boolean = false) => {
  // 使用 drawStampUtils 进行绘制
  drawStampUtils.refreshStamp(refreshSecurityPattern, refreshOld, refreshRoughEdge)

  // 确保拖动设置与当前状态一致
  drawStampUtils.setDraggable(isDraggable.value)
  stampStore.setConfig(drawStampUtils.getDrawConfigs())
  syncConfigToParent()

  // 更新文字路径
  companyTextPaths = drawStampUtils.drawCompanyUtils.getTextPaths()
  codeTextPaths = drawStampUtils.drawCodeUtils.getTextPaths()
  stampTypeTextPaths = drawStampUtils.drawStampTypeUtils.getTextPaths()
  taxNumberTextPaths = drawStampUtils.drawTaxNumberUtils.getTextPaths()
  allTextPaths = [...companyTextPaths, ...codeTextPaths, ...stampTypeTextPaths, ...taxNumberTextPaths]
}

const roundDimension = (value: number) => Math.round(value * 10) / 10

const handleExtractorApply = async (payload: {
  dataUrl: string
  width: number
  height: number
  color: string
  replaceCurrent: boolean
}) => {
  if (!drawStampUtils) return
  const aspect = Math.max(0.05, payload.width / payload.height)

  if (payload.replaceCurrent) {
    const sourceConfig = stampStore.state.config || drawStampUtils.getDrawConfigs()
    const nextConfig = JSON.parse(JSON.stringify(sourceConfig)) as IDrawStampConfig
    const maxSide = 40
    const nextWidth = Math.min(50, Math.max(1, roundDimension(aspect >= 1 ? maxSide : maxSide * aspect)))
    const nextHeight = Math.min(50, Math.max(1, roundDimension(aspect >= 1 ? maxSide / aspect : maxSide)))

    nextConfig.width = nextWidth
    nextConfig.height = nextHeight
    nextConfig.primaryColor = payload.color
    nextConfig.companyList = []
    nextConfig.stampTypeList = []
    nextConfig.stampCodeList = []
    if (nextConfig.stampCode) nextConfig.stampCode.code = ''
    if (nextConfig.taxNumber) nextConfig.taxNumber.code = ''
    if (nextConfig.company) {
      nextConfig.company.companyName = ''
      nextConfig.company.shape = 'rectangle'
    }
    if (nextConfig.drawStar) nextConfig.drawStar.drawStar = false
    nextConfig.innerCircleList = []
    nextConfig.svgList = []
    nextConfig.lineList = []
    if (nextConfig.roughEdge) nextConfig.roughEdge.drawRoughEdge = false
    if (nextConfig.agingEffect) nextConfig.agingEffect.applyAging = false
    nextConfig.openManualAging = false
    if (nextConfig.securityPattern) nextConfig.securityPattern.openSecurityPattern = false
    if (nextConfig.innerCircle) nextConfig.innerCircle.drawInnerCircle = false
    if (nextConfig.outThinCircle) nextConfig.outThinCircle.drawInnerCircle = false
    if (nextConfig.outBorder) {
      nextConfig.outBorder.drawInnerCircle = false
      nextConfig.outBorder.fillBackground = false
    }
    nextConfig.offsetX = 0
    nextConfig.offsetY = 0
    nextConfig.imageList = [{
      imageUrl: payload.dataUrl,
      imageWidth: nextWidth,
      imageHeight: nextHeight,
      positionX: 0,
      positionY: 0,
      keepAspectRatio: true,
      rotation: 0
    }]

    stampStore.setConfig(nextConfig)
    drawStampUtils.setDrawConfigs(nextConfig)
    await nextTick()
    propertiesPanelRef.value?.restoreDrawConfigs()
    drawStamp()
    await nextTick()
    handleSelectElement('image-0', 'image', 0)
    elementListRef.value?.setSelectedElement?.('image-0')
  } else {
    let newIndex = -1
    stampStore.updateConfig((config) => {
      if (!config.imageList) config.imageList = []
      if (config.imageList.length >= 10) {
        newIndex = -2
        return
      }
      const maxWidth = config.width
      const maxHeight = config.height
      let imageWidth = maxWidth
      let imageHeight = maxWidth / aspect
      if (imageHeight > maxHeight) {
        imageHeight = maxHeight
        imageWidth = maxHeight * aspect
      }
      config.imageList.push({
        imageUrl: payload.dataUrl,
        imageWidth: roundDimension(imageWidth),
        imageHeight: roundDimension(imageHeight),
        positionX: 0,
        positionY: 0,
        keepAspectRatio: true,
        rotation: 0
      })
      newIndex = config.imageList.length - 1
    })

    if (newIndex === -2) {
      window.alert('图片图层数量已达上限（10 个）。')
      return
    }
    if (newIndex < 0) return
    await nextTick()
    propertiesPanelRef.value?.restoreDrawConfigs()
    drawStamp()
    await nextTick()
    handleSelectElement(`image-${newIndex}`, 'image', newIndex)
    elementListRef.value?.setSelectedElement?.(`image-${newIndex}`)
  }

  showExtractor.value = false
}

// 画布始终跟随中间栏的实际可用尺寸，避免固定 600×600 留下空白
const resizeCanvasToWrapper = () => {
  if (!drawStampUtils || !canvasWrapper.value) return
  const rect = canvasWrapper.value.getBoundingClientRect()
  if (rect.width <= 0 || rect.height <= 0) return
  if (drawStampUtils.resizeCanvas(rect.width, rect.height)) {
    drawStamp()
  }
}

// 触发文件选择
const triggerTemplateFileLoad = () => {
  templateFileInput.value?.click()
}

// 加载模板文件
const loadTemplateFile = async (event: Event) => {
  const inputEl = event.target as HTMLInputElement
  if (!inputEl.files?.length || !drawStampUtils) return

  try {
    const file = inputEl.files[0]
    const text = await file.text()
    const config = JSON.parse(text) as IDrawStampConfig

    // 设置新的配置
    const newConfig = JSON.parse(JSON.stringify(config)) as IDrawStampConfig
    newConfig.ruler.showRuler = true
    newConfig.ruler.showFullRuler = true
    newConfig.ruler.showSideRuler = true
    newConfig.ruler.showCrossLine = true
    newConfig.ruler.showCurrentPositionText = true
    newConfig.ruler.showDashLine = true

    if (config.company) {
      newConfig.company.startAngle = config.company.startAngle
      newConfig.company.rotateDirection = config.company.rotateDirection
    }

    if (!newConfig.svgList) {
      newConfig.svgList = []
    }

    drawStampUtils.setDrawConfigs(newConfig)
    stampStore.setConfig(newConfig)
    syncConfigToParent()
    drawStamp()

    // 更新编辑器控件
    await nextTick()
    propertiesPanelRef.value?.restoreDrawConfigs()
  } catch (error) {
    console.error(t('errors.loadTemplateFailed') + ':', error)
    alert(t('errors.loadTemplateFailed'))
  } finally {
    // 清除文件选择，以便可以再次选择同一个文件
    inputEl.value = ''
  }
}

// 保存图片（本地下载，无后端限制）
const saveStampAsPNG = () => {
  if (!drawStampUtils) return
  const baseSize = drawStampUtils.getExportBaseSize()
  defaultExportWidth.value = Math.round(baseSize.width)
  defaultExportHeight.value = Math.round(baseSize.height)
  resetExportSize()
  selectedFormat.value = 'png'
  jpegQuality.value = 92

  showFormatDialog.value = true
}

const closeFormatDialog = () => {
  showFormatDialog.value = false
}

const confirmExport = async () => {
  closeFormatDialog()

  if (!drawStampUtils) return
  const width = clampExportSize(exportWidth.value, Math.round(defaultExportWidth.value) || MIN_EXPORT_SIZE)
  const height = clampExportSize(exportHeight.value, Math.round(defaultExportHeight.value) || MIN_EXPORT_SIZE)
  const quality = selectedFormat.value === 'jpeg' ? jpegQuality.value / 100 : 0.92

  // 执行下载
  drawStampUtils.saveStampAsPNG(selectedFormat.value, quality, Math.round(width), Math.round(height))
}

const resetStamp = async () => {
  if (!drawStampUtils) return
  const defaultConfig = new InitDrawStampConfigsUtils().initDrawStampConfigs()
  const freshConfig = JSON.parse(JSON.stringify(defaultConfig)) as IDrawStampConfig

  drawStampUtils.setDrawConfigs(freshConfig)
  stampStore.setConfig(freshConfig)
  selectedElement.value = ''
  selectedElementType.value = ''
  selectedElementIndex.value = -1
  await nextTick()
  propertiesPanelRef.value?.restoreDrawConfigs()
  drawStamp()
  await nextTick()
  handleSelectElement('basic-settings', 'basic', 0)
  elementListRef.value?.setSelectedElement?.('basic-settings')
}

// 清理未启用的效果数组，减小模板文件大小
const cleanConfigForTemplate = (config: IDrawStampConfig): IDrawStampConfig => {
  const cleanedConfig = JSON.parse(JSON.stringify(config)) as IDrawStampConfig

  // 如果做旧效果未开启，删除做旧参数数组
  if (cleanedConfig.agingEffect && !cleanedConfig.agingEffect.applyAging) {
    (cleanedConfig.agingEffect as any).agingEffectParams = undefined
  }

  // 如果毛边效果未开启，删除毛边参数数组
  if (cleanedConfig.roughEdge && !cleanedConfig.roughEdge.drawRoughEdge) {
    (cleanedConfig.roughEdge as any).roughEdgeParams = undefined
  }

  // 如果防伪纹路未开启，删除防伪纹路参数数组
  if (cleanedConfig.securityPattern && !cleanedConfig.securityPattern.openSecurityPattern) {
    (cleanedConfig.securityPattern as any).securityPatternParams = undefined
  }

  return cleanedConfig
}

// 导出当前设置为模板（弹出元信息对话框）
const saveCurrentAsTemplate = () => {
  if (!drawStampUtils) return

  const currentConfig = drawStampUtils.getDrawConfigs()
  // 清理未启用的效果数组
  const cleanedConfig = cleanConfigForTemplate(currentConfig)

  // 预填标题
  const defaultTitle =
    cleanedConfig.title ||
    cleanedConfig.stampType?.stampType ||
    cleanedConfig.company?.companyName ||
    ''
  templateTitle.value = defaultTitle

  // 预填分类（多个分类使用空格分隔）
  const defaultCategories = Array.isArray(cleanedConfig.categories)
    ? cleanedConfig.categories.join(' ')
    : cleanedConfig.category || ''
  templateCategories.value = defaultCategories

  pendingTemplateConfig.value = cleanedConfig
  showTemplateMetaDialog.value = true
}

const closeTemplateMetaDialog = () => {
  showTemplateMetaDialog.value = false
  pendingTemplateConfig.value = null
}

const confirmSaveTemplate = () => {
  if (!pendingTemplateConfig.value) {
    closeTemplateMetaDialog()
    return
  }

  const config = pendingTemplateConfig.value

  const title = templateTitle.value.trim()
  if (title) {
    config.title = title
  }

  const categoriesInput = templateCategories.value.trim()
  if (categoriesInput) {
    const parts = categoriesInput.split(/\s+/).filter(Boolean)
    if (parts.length > 0) {
      config.category = parts[0]
      config.categories = parts
    }
  }

  // 使用紧凑格式（无缩进和换行）来减小文件大小，并排除 undefined 字段
  const jsonStr = JSON.stringify(config, (_key, value) => {
    // JSON.stringify 会自动排除 undefined 值，所以直接返回 value 即可
    return value
  })
  const blob = new Blob([jsonStr], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  const safeTitle = (config.title && config.title.trim()) || 'stamp_template'
  // 将中文标题中的空格替换为下划线，避免文件名问题
  const fileName = `${safeTitle.replace(/\s+/g, '_')}.json`
  link.download = fileName
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  URL.revokeObjectURL(url)

  closeTemplateMetaDialog()
}

// 更新印章绘制，从 PropertiesPanel 组件中调用
const updateDrawStamp = (newConfig: IDrawStampConfig, refreshSecurityPattern: boolean, refreshOld: boolean, refreshRoughEdge: boolean) => {
  drawStampUtils.setDrawConfigs(newConfig)
  drawStampUtils.refreshStamp(refreshSecurityPattern, refreshOld, refreshRoughEdge)
  stampStore.setConfig(newConfig)
  syncConfigToParent()
}

// 修改字体预览更新函数
const updateFontPreview = (event: Event) => {
  const element = event.target as HTMLElement
  const fontFamily = element.tagName === 'SELECT'
    ? (element as HTMLSelectElement).value
    : (element as HTMLInputElement).value

  element.style.setProperty('--current-font', fontFamily)

  // 如果是 select 变化，同步更新 input
  if (element.tagName === 'SELECT') {
    const inputEl = element.parentElement?.querySelector('.font-input') as HTMLInputElement
    if (inputEl) {
      inputEl.value = fontFamily
      inputEl.style.setProperty('--current-font', fontFamily)
    }
  }

  // 如果 input 变化，同步更新 select
  if (element.tagName === 'INPUT') {
    const selectEl = element.parentElement?.querySelector('.font-select') as HTMLSelectElement
    if (selectEl) {
      selectEl.value = fontFamily
      selectEl.style.setProperty('--current-font', fontFamily)
    }
  }
}

// 添加鼠标移动检测
const handleMouseMove = (event: MouseEvent) => {
  if (!drawStampUtils?.canvas) return

  const rect = drawStampUtils.canvas.getBoundingClientRect()
  const x = event.clientX - rect.left
  const y = event.clientY - rect.top

  // 检查是否悬停在文字上
  let isOverText = false
  for (const textPath of allTextPaths) {
    if (x >= textPath.bounds.x &&
        x <= textPath.bounds.x + textPath.bounds.width &&
        y >= textPath.bounds.y &&
        y <= textPath.bounds.y + textPath.bounds.height) {
      isOverText = true
      drawStampUtils.canvas.style.cursor = 'pointer'
      return
    }
  }

  if (!isOverText) {
    drawStampUtils.canvas.style.cursor = isDraggable.value ? 'move' : 'default'
  }
}

// 添加点击事件处理
const handleCanvasClick = (event: MouseEvent) => {
  if (!drawStampUtils?.canvas) return

  const rect = drawStampUtils.canvas.getBoundingClientRect()
  const x = event.clientX - rect.left
  const y = event.clientY - rect.top

  // 检查点击的文字
  for (const textPath of allTextPaths) {
    if (x >= textPath.bounds.x &&
        x <= textPath.bounds.x + textPath.bounds.width &&
        y >= textPath.bounds.y &&
        y <= textPath.bounds.y + textPath.bounds.height) {
      // 可以在这里添加点击文字的处理逻辑
      return
    }
  }
}

// 父组件如果更新了传入的模板配置，这里做一次同步
watch(
  () => props.modelValue,
  (newVal) => {
    if (!drawStampUtils || !newVal) return
    const cloned = JSON.parse(JSON.stringify(newVal)) as IDrawStampConfig
    isUpdatingFromParent = true
    try {
      drawStampUtils.setDrawConfigs(cloned)
      stampStore.setConfig(cloned)
      // 这里仅刷新画面，但不会通过 syncConfigToParent 再次向父组件回推，避免递归
      drawStamp(false, false, false)
    } finally {
      isUpdatingFromParent = false
    }
  }
)

// 在组件挂载时初始化
onMounted(async () => {
  let restoredDraft: WorkbenchDraft | null = null
  try {
    restoredDraft = await loadWorkbenchDraft()
  } catch (error) {
    console.warn('读取本地草稿失败', error)
  }
  initDrawStampUtils(restoredDraft?.config)
  if (restoredDraft) {
    lastDraftSavedAt.value = restoredDraft.savedAt
    draftStatus.value = 'saved'
  }
  resizeCanvasToWrapper()
  if (canvasWrapper.value) {
    canvasResizeObserver = new ResizeObserver(resizeCanvasToWrapper)
    canvasResizeObserver.observe(canvasWrapper.value)
  }
  await getSystemFonts()

  // 设置初始拖动状态
  drawStampUtils.setDraggable(isDraggable.value)
  if (stampCanvas.value) {
    stampCanvas.value.style.cursor = isDraggable.value ? 'move' : 'default'
  }

  drawStamp()
  // 初始化所有字体选择器的预览
  document.querySelectorAll('.font-select, .font-input').forEach((element) => {
    if (element instanceof HTMLElement) {
      updateFontPreview({ target: element } as unknown as Event)
    }
  })
  isDrawStampUtilsReady.value = true

  if (restoredDraft) {
    showRestoreToast.value = true
    restoreToastTimer = window.setTimeout(() => {
      showRestoreToast.value = false
      restoreToastTimer = undefined
    }, 3600)
  }

  storageReady = true
  void persistDraft()

  // 默认选中基础设置
  await nextTick()
  handleSelectElement('basic-settings', 'basic', 0)
  elementListRef.value?.setSelectedElement?.('basic-settings')

  window.addEventListener('mousemove', handleMouseMove)
  drawStampUtils?.canvas?.addEventListener('click', handleCanvasClick)
  window.addEventListener('pointerdown', handleGlobalPointerDown)
  window.addEventListener('keydown', handleGlobalKeydown)
  window.addEventListener('beforeunload', handleBeforeUnload)
  window.addEventListener('pagehide', handleBeforeUnload)
  document.addEventListener('visibilitychange', handleVisibilityChange)
})

// 在组件卸载时移除事件监听
onUnmounted(() => {
  if (storageReady) {
    persistDraftSync()
  }
  if (autosaveTimer) {
    window.clearTimeout(autosaveTimer)
    autosaveTimer = undefined
  }
  if (restoreToastTimer) {
    window.clearTimeout(restoreToastTimer)
    restoreToastTimer = undefined
  }
  canvasResizeObserver?.disconnect()
  canvasResizeObserver = null
  window.removeEventListener('mousemove', handleMouseMove)
  drawStampUtils?.canvas?.removeEventListener('click', handleCanvasClick)
  window.removeEventListener('pointerdown', handleGlobalPointerDown)
  window.removeEventListener('keydown', handleGlobalKeydown)
  window.removeEventListener('beforeunload', handleBeforeUnload)
  window.removeEventListener('pagehide', handleBeforeUnload)
  document.removeEventListener('visibilitychange', handleVisibilityChange)
})
</script>

<style scoped src="./StampWorkspace.css"></style>
