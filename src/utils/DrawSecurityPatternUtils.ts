import { ISecurityPattern } from "../DrawStampTypes"

export class DrawSecurityPatternUtils {
    private mmToPixel = 10

    constructor(mmToPixel: number) {
        this.mmToPixel = mmToPixel
    }   

    drawSecurityPattern(
        ctx: CanvasRenderingContext2D,
        securityPattern: ISecurityPattern,
        centerX: number,
        centerY: number,
        radiusX: number,
        radiusY: number,
        forceRefresh: boolean,
        boundaryPoints?: Array<{ x: number; y: number; normalAngle: number }>
    ) {
        ctx.save()
        ctx.strokeStyle = '#FFFFFF'
        ctx.lineWidth = securityPattern.securityPatternWidth * this.mmToPixel
        ctx.globalCompositeOperation = 'destination-out'

        const angleRangeRad = (securityPattern.securityPatternAngleRange * Math.PI) / 180

        const useBoundary = boundaryPoints !== undefined
        const params = securityPattern.securityPatternParams || []
        const paramsAreBoundary = params.length > 0 && typeof params[0].x === 'number' && typeof params[0].y === 'number'

        // 参数为空、强制刷新或形状来源变化时重新生成
        if (forceRefresh || params.length === 0 || paramsAreBoundary !== useBoundary) {
            securityPattern.securityPatternParams = []
            if (useBoundary) {
                if (!boundaryPoints || boundaryPoints.length === 0) {
                    ctx.restore()
                    return
                }
                for (let i = 0; i < securityPattern.securityPatternCount; i++) {
                    const point = boundaryPoints[Math.floor(Math.random() * boundaryPoints.length)]
                    const lineAngle = point.normalAngle + (Math.random() - 0.5) * angleRangeRad
                    securityPattern.securityPatternParams.push({angle: 0, lineAngle, x: point.x, y: point.y})
                }
            } else {
                for (let i = 0; i < securityPattern.securityPatternCount; i++) {
                    const angle = Math.random() * Math.PI * 2
                    const normalAngle = Math.atan2(radiusY * Math.cos(angle), radiusX * Math.sin(angle))
                    const lineAngle = normalAngle + (Math.random() - 0.5) * angleRangeRad
                    securityPattern.securityPatternParams.push({angle, lineAngle})
                }
            }
        }

        // 使用保存的参数制纹路
        securityPattern.securityPatternParams.forEach(({angle, lineAngle, x: pointX, y: pointY}) => {
            const x = typeof pointX === 'number' ? pointX : centerX + radiusX * Math.cos(angle)
            const y = typeof pointY === 'number' ? pointY : centerY + radiusY * Math.sin(angle)

            const length = securityPattern.securityPatternLength * this.mmToPixel
            const startX = x - (length / 2) * Math.cos(lineAngle)
            const startY = y - (length / 2) * Math.sin(lineAngle)
            const endX = x + (length / 2) * Math.cos(lineAngle)
            const endY = y + (length / 2) * Math.sin(lineAngle)

            ctx.beginPath()
            ctx.moveTo(startX, startY)
            ctx.lineTo(endX, endY)
            ctx.stroke()
        })

        ctx.restore()
    }
}
