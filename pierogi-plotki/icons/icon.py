"""Draws icon.svg: a pieróg with some news. Run: python3 icons/icon.py"""
import math, os
K, W, R, Y, B, G = "#17131c", "#fffdf6", "#e3262e", "#ffc21a", "#3fb7e8", "#1f9a50"
def rays(n=16, r0=0, r1=400):
    return "".join(f'M256 256L{256+r1*math.cos(a):.0f} {256+r1*math.sin(a):.0f}L{256+r1*math.cos(b):.0f} {256+r1*math.sin(b):.0f}Z' for i in range(n) for a, b in [(i*2*math.pi/n, (i+.5)*2*math.pi/n)])
# crimped edge: bumps along the top arc, corner to corner
pts = [(256 - 158*math.cos(t), 344 - 150*math.sin(t)) for t in [math.pi*i/14 for i in range(15)]]
edge = "".join(f'<circle cx="{x:.0f}" cy="{y:.0f}" r="21"/>' for x, y in pts)
body = '<path d="M98 344A158 150 0 0 1 414 344Q414 392 256 392Q98 392 98 344Z"/>'
crimp = "".join(f'M{256-152*math.cos(t):.0f} {344-144*math.sin(t):.0f}L{256-122*math.cos(t):.0f} {344-114*math.sin(t):.0f}' for t in [math.pi*(i+.5)/14 for i in range(1, 13)])
bubble = '<path d="M300 58H424Q452 58 452 86V142Q452 170 424 170H384L352 208L350 170H300Q272 170 272 142V86Q272 58 300 58Z"/>'
def leaf(x, y, r): return f'<g transform="translate({x} {y}) rotate({r})"><path d="M0 0Q30 -34 0 -92Q-30 -34 0 0Z" fill="{G}" stroke="{K}" stroke-width="10" stroke-linejoin="round"/><path d="M0 -20V-66" stroke="{W}" stroke-width="7" stroke-linecap="round"/></g>'
svg = f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><rect width="512" height="512" fill="{R}"/><path d="{rays()}" fill="#c81c25"/>
<circle cx="256" cy="270" r="196" fill="{Y}" stroke="{K}" stroke-width="12"/>
{leaf(150, 420, -64)}{leaf(362, 420, 64)}{leaf(186, 436, -98)}{leaf(326, 436, 98)}
<g fill="{K}" stroke="{K}" stroke-width="26" stroke-linejoin="round">{edge}{body}</g><g fill="#ffeecb">{edge}{body}</g><path d="{crimp}" stroke="#d9a765" stroke-width="8" stroke-linecap="round"/>
<path d="M178 312q18 -22 36 0M264 312q18 -22 36 0" fill="none" stroke="{K}" stroke-width="12" stroke-linecap="round"/><ellipse cx="241" cy="348" rx="17" ry="20" fill="{K}"/><ellipse cx="241" cy="358" rx="10" ry="8" fill="{R}"/><g fill="#ff9d8a"><circle cx="166" cy="344" r="17"/><circle cx="314" cy="344" r="17"/></g>
<g fill="{W}" stroke="{K}" stroke-width="13" stroke-linejoin="round">{bubble}</g><g fill="{K}"><circle cx="318" cy="114" r="13"/><circle cx="362" cy="114" r="13"/><circle cx="406" cy="114" r="13"/></g></svg>
'''
open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "icon.svg"), "w").write(svg)
