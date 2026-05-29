<template>
  <v-card>
    <v-card-title>Girar Ruleta</v-card-title>
    <v-card-text>
      <div class="wheel-wrapper">
        <div class="pointer"></div>
        <div
          class="wheel"
          :class="{ spinning }"
          :style="{ transform: `rotate(${rotation}deg)` }"
        >
          <svg viewBox="0 0 400 400" xmlns="http://www.w3.org/2000/svg">
            <g transform="translate(200, 200)">
              <path
                v-for="(option, i) in options"
                :key="option.id"
                :d="getSlicePath(i)"
                :fill="getColor(i)"
                stroke="white"
                stroke-width="2"
              />
              <text
                v-for="(option, i) in options"
                :key="'text-' + option.id"
                :x="getTextX(i)"
                :y="getTextY(i)"
                text-anchor="middle"
                dominant-baseline="middle"
                fill="white"
                stroke="rgba(0,0,0,0.5)"
                stroke-width="0.8"
                font-size="13"
                font-weight="bold"
              >
                {{ truncateText(option.text) }}
                <title>{{ option.text }}</title>
              </text>
            </g>
          </svg>
        </div>
      </div>
      <p class="text-body-2 text-medium-emphasis mb-4 text-center mt-2">
        Opciones: {{ options.length }}
      </p>
      <v-btn
        @click="handleSpin"
        :disabled="disabled || options.length < 2 || spinning"
        color="error"
        block
      >
        <span v-if="spinning">Girando...</span>
        <span v-else-if="options.length < 2">Minimo 2 opciones</span>
        <span v-else>Girar Ruleta</span>
      </v-btn>
    </v-card-text>
  </v-card>
</template>

<script setup lang="ts">
import { ref, watch, nextTick } from 'vue'

interface WheelOption {
  id: number
  text: string
}

const props = defineProps<{
  options: WheelOption[]
  winnerIndex?: number | null
  disabled?: boolean
}>()

const emit = defineEmits<{
  (e: 'spin'): void
  (e: 'spin-complete', winner: WheelOption): void
}>()

const rotation = ref(-90)
const spinning = ref(false)

const COLORS = [
  '#F44336', '#E91E63', '#9C27B0', '#673AB7',
  '#3F51B5', '#2196F3', '#03A9F4', '#00BCD4',
  '#009688', '#4CAF50', '#8BC34A', '#CDDC39',
  '#FFEB3B', '#FFC107', '#FF9800', '#FF5722'
]

function polar(cx: number, cy: number, r: number, angleDeg: number) {
  const rad = (angleDeg * Math.PI) / 180
  return {
    x: cx + r * Math.cos(rad),
    y: cy + r * Math.sin(rad)
  }
}

function getSlicePath(i: number) {
  const sliceAngle = 360 / props.options.length
  const startAngle = i * sliceAngle
  const endAngle = (i + 1) * sliceAngle
  const largeArcFlag = sliceAngle > 180 ? 1 : 0

  const start = polar(0, 0, 180, startAngle)
  const end = polar(0, 0, 180, endAngle)

  return `M 0 0 L ${start.x} ${start.y} A 180 180 0 ${largeArcFlag} 1 ${end.x} ${end.y} Z`
}

function getTextX(i: number) {
  const sliceAngle = 360 / props.options.length
  const midAngle = (i + 0.5) * sliceAngle
  return 115 * Math.cos((midAngle * Math.PI) / 180)
}

function getTextY(i: number) {
  const sliceAngle = 360 / props.options.length
  const midAngle = (i + 0.5) * sliceAngle
  return 115 * Math.sin((midAngle * Math.PI) / 180)
}

function getColor(i: number) {
  return COLORS[i % COLORS.length]
}

function truncateText(text: string) {
  if (text.length <= 15) return text
  return text.substring(0, 15) + '...'
}

function handleSpin() {
  if (spinning.value || props.options.length < 2) return
  emit('spin')
}

watch(() => props.winnerIndex, async (newVal) => {
  if (newVal !== null && newVal !== undefined && !spinning.value) {
    await nextTick()
    startSpin()
  }
})

function startSpin() {
  if (spinning.value || props.winnerIndex == null) return
  spinning.value = true

  const sliceAngle = 360 / props.options.length
  const offset = Math.random() * sliceAngle
  const base = 270 - props.winnerIndex * sliceAngle - offset
  const minRotation = rotation.value + 1800
  const k = Math.ceil((minRotation - base) / 360)
  rotation.value = base + k * 360

  setTimeout(() => {
    spinning.value = false
    if (props.winnerIndex != null) {
      emit('spin-complete', props.options[props.winnerIndex])
    }
  }, 15000)
}
</script>

<style scoped>
.wheel-wrapper {
  position: relative;
  width: 100%;
  max-width: 320px;
  margin: 0 auto;
  aspect-ratio: 1 / 1;
}

.pointer {
  position: absolute;
  top: -10px;
  left: 50%;
  transform: translateX(-50%);
  width: 0;
  height: 0;
  border-left: 15px solid transparent;
  border-right: 15px solid transparent;
  border-top: 30px solid #333;
  z-index: 10;
  filter: drop-shadow(0 2px 4px rgba(0, 0, 0, 0.3));
}

.wheel {
  width: 100%;
  height: 100%;
  border-radius: 50%;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.15);
  transition: none;
}

.wheel.spinning {
  transition: transform 15s cubic-bezier(0.1, 0.7, 0.1, 1);
}

.wheel svg {
  width: 100%;
  height: 100%;
  display: block;
}
</style>
