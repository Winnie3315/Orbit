// Semicolons mark independent expressions that can wrap on narrow screens.
const physicsTex=String.raw`
\delta=\frac{\Delta x}{|x|};\delta_{\%}=100\delta
\delta(x^a y^b)\approx |a|\delta_x+|b|\delta_y
v_x=v\cos\theta;v_y=v\sin\theta
R^2=X^2+Y^2;\tan\theta=\frac YX
\bar v=\frac{\Delta x}{\Delta t}
v=\frac{dx}{dt};a=\frac{dv}{dt}
v=u+at
s=\frac{(u+v)t}{2}
s=ut+\frac{at^2}{2}
v^2=u^2+2as
y=y_0+x\tan\theta-\frac{gx^2}{2u^2\cos^2\theta}
H=\frac{u^2\sin^2\theta}{2g}
T=\frac{2u\sin\theta}{g};R=\frac{u^2\sin(2\theta)}g
p=mv;\sum F=\frac{dp}{dt};\sum F=ma\quad(m=\mathrm{const})
J=F_{\mathrm{avg}}\Delta t=\Delta p
\sum p_{\mathrm{before}}=\sum p_{\mathrm{after}}
u_1-u_2=v_2-v_1
M=Fd_\perp=Fr\sin\theta
\sum F=0;\sum M=0
\rho=\frac mV;p=\frac{F_\perp}A
\Delta p=\rho g\Delta h;F_A=\rho gV_{\mathrm{sub}}
W=Fs\cos\theta
P=\frac Wt;P=Fv\cos\theta;\eta=\frac{E_{\mathrm{useful}}}{E_{\mathrm{in}}}
K=\frac{mv^2}2;W_{\mathrm{net}}=\Delta K
\Delta U=mg\Delta h
F=k\Delta L;U=\frac{F\Delta L}2=\frac{k(\Delta L)^2}2
\sigma=\frac FA;\varepsilon=\frac{\Delta L}L;E=\frac\sigma\varepsilon
f=\frac1T;v=f\lambda
\Delta\varphi=\frac{2\pi\Delta x}{\lambda};\Delta\varphi=\frac{2\pi\Delta t}T
I=\frac PA;I\propto A_{\mathrm{wave}}^2
f'=\frac{fv}{v\mp u}
I=I_0\cos^2\theta
L=\frac{n\lambda}2;f_n=\frac{nv}{2L}
L=\frac{(2n-1)\lambda}4
\Delta s=n\lambda;\Delta s=\left(n+\frac12\right)\lambda
w=\frac{\lambda D}a
d\sin\theta=n\lambda;d=\frac1N
I=\frac{\Delta Q}{\Delta t};I=nqAv
V=\frac WQ;P=VI=I^2R=\frac{V^2}R
R=\frac VI;R=\frac{\rho L}A
\sum I_{\mathrm{in}}=\sum I_{\mathrm{out}};\sum\mathcal E=\sum IR
R_{\mathrm{s}}=\sum R_i;\frac1{R_{\mathrm{p}}}=\sum\frac1{R_i}
\mathcal E=\frac{W_{\mathrm{source}}}Q;V=\mathcal E-Ir
V_2=V\frac{R_2}{R_1+R_2}
A=Z+N;q=(Z-n_e)e
\frac qe=\frac{2N_u-N_d}3
s=r\theta;\omega=\frac{2\pi}T=2\pi f;v=r\omega
a=\frac{v^2}r=r\omega^2;\sum F_r=\frac{mv^2}r
F=\frac{GMm}{r^2};g=\frac Fm=\frac{GM}{r^2}
v=\sqrt{\frac{GM}r};T^2=\frac{4\pi^2r^3}{GM}
\varphi=-\frac{GM}r;U=m\varphi;g_r=-\frac{d\varphi}{dr}
\frac T{\mathrm K}=\frac t{^\circ\mathrm C}+273{,}15
Q=mc\Delta T
Q=mL
n=\frac mM=\frac N{N_A};R=N_Ak
pV=nRT=NkT
pV=\frac{Nm\langle v^2\rangle}3;p=\frac{\rho\langle v^2\rangle}3
\frac{m\langle v^2\rangle}2=\frac{3kT}2;U=\frac{3nRT}2
W_{\mathrm{by}}=p\Delta V;W_{\mathrm{on}}=-p\Delta V
\Delta U=Q+W_{\mathrm{on}}=Q-W_{\mathrm{by}}
a=-\omega^2x;x=A\sin(\omega t+\varphi)
v=A\omega\cos(\omega t+\varphi);v=\pm\omega\sqrt{A^2-x^2}
E=\frac{m\omega^2A^2}2;U=\frac{m\omega^2x^2}2;K=E-U
T_{\mathrm{spring}}=2\pi\sqrt{\frac mk};T_{\mathrm{pend}}=2\pi\sqrt{\frac Lg}
F=qE;\Delta U=q\Delta V;\Delta K=-q\Delta V
E_x=-\frac{dV}{dx};E=\frac{|\Delta V|}d
F_r=\frac{kQq}{r^2};E_r=\frac{kQ}{r^2};k=\frac1{4\pi\varepsilon_0}
V=\frac{kQ}r;U=\frac{kQq}r
C=\frac QV;C_{\mathrm p}=\sum C_i;\frac1{C_{\mathrm s}}=\sum\frac1{C_i}
W=\frac{QV}2=\frac{CV^2}2=\frac{Q^2}{2C}
\tau=RC;X=X_0e^{-\frac t{RC}}
F=|q|vB\sin\theta
F=BIL\sin\theta
r=\frac{mv_\perp}{|q|B};T=\frac{2\pi m}{|q|B}
\Phi=BA\cos\theta;\mathcal E=-\frac{d(N\Phi)}{dt}
I=I_0\sin\omega t;I_{\mathrm{rms}}=\frac{I_0}{\sqrt2};V_{\mathrm{rms}}=\frac{V_0}{\sqrt2}
P_{\mathrm{avg}}=I_{\mathrm{rms}}^2R=\frac{V_{\mathrm{rms}}^2}R=\frac{P_{\mathrm{peak}}}2
\Delta V\approx\frac I{f_{\mathrm{ripple}}C}
E=hf=\frac{hc}\lambda;p=\frac Ec=\frac h\lambda
hf=\Phi+K_{\max};\Phi=hf_0;K_{\max}=eU_s
\lambda=\frac hp=\frac h{\sqrt{2mK}}
\Delta E=hf=\frac{hc}\lambda;1\,\mathrm{eV}=e\cdot1\,\mathrm V
\Delta m=Zm_p+Nm_n-m_{\mathrm{nuc}};E_b=\Delta mc^2
A=-\frac{dN}{dt}=\lambda N;N=N_0 e^{-\lambda t}
T_{\frac12}=\frac{\ln 2}{\lambda};A=A_0\,2^{-\frac{t}{T_{\frac12}}}
d=\frac{ct}2
Z=\rho c;\frac{I_r}{I_i}=\left(\frac{Z_2-Z_1}{Z_2+Z_1}\right)^2
I=I_0e^{-\mu x};x_{\frac12}=\frac{\ln 2}{\mu}
\lambda_{\min}=\frac{hc}{eV};E_\gamma=m_e c^2
F=\frac L{4\pi d^2}
L=4\pi R^2\sigma T^4;\lambda_{\max}T=b
z=\frac{\lambda_{\mathrm{obs}}-\lambda_0}{\lambda_0}\approx\frac vc
v\approx H_0d;t_H=\frac1{H_0}
k=\frac{\Delta y}{\Delta x};b=y-kx
y=Ax^n\Rightarrow\ln y=\ln A+n\ln x
\Delta k=|k_{\mathrm{best}}-k_{\mathrm{ext}}|
\mathrm N=\frac{\mathrm{kg}\cdot\mathrm m}{\mathrm s^2};\mathrm J=\mathrm N\cdot\mathrm m;\mathrm W=\frac{\mathrm J}{\mathrm s}
A=\frac{\pi d^2}4;S=4\pi r^2;V=\frac{4\pi r^3}3
t=\sqrt{\frac{2h}g};v=\sqrt{2gh}
F_\parallel=mg\sin\alpha;F_\perp=mg\cos\alpha
B\approx\frac{\mu_0NI}L
M=\frac1{\sqrt{(1-r^2)^2+(2\zeta r)^2}}
`.trim().split("\n");
const mathTex=String.raw`
x_{1,2}=\frac{-b\pm\sqrt{D}}{2a}#D=b^2-4ac;a\ne0
f^{-1}(y)=\frac{y-b}a#f(x)=ax+b;a\ne0
(x-a)^2+(y-b)^2=r^2#m=\frac{y_2-y_1}{x_2-x_1};x_2\ne x_1
s=r\theta#A=\frac{r^2\theta}{2}
\sin^2 x+\cos^2 x=1#1+\tan^2 x=\sec^2 x
T_{k+1}=\binom nk a^{n-k}b^k#\binom nk=\frac{n!}{k!(n-k)!}
S_n=\frac{n[2a+(n-1)d]}2#S_n=\frac{a(1-r^n)}{1-r};r\ne1
\frac d{dx}x^n=nx^{n-1}#\frac d{dx}f(g(x))=f'(g(x))g'(x)
\int x^n\,dx=\frac{x^{n+1}}{n+1}+C;n\ne-1#\int_a^b f(x)\,dx=F(b)-F(a);F'=f
P(x)=(x{-}a)Q(x)+P(a)#P(a)=0\iff (x-a)\mid P(x)
\log_a(xy)=\log_a x+\log_a y#\log_a x=\frac{\ln x}{\ln a}
x_{n+1}=g(x_n)#\sqrt A\approx\frac12\left(x+\frac Ax\right)
\vec a\cdot\vec b=|\vec a||\vec b|\cos\theta#\vec a\cdot\vec b=a_1 b_1+a_2 b_2+a_3 b_3
y=y_0e^{kx}#\frac{dy}{dx}=ky;y(0)=y_0
|a+bi|=\sqrt{a^2+b^2}#z\bar z=|z|^2
\sum F_x=\sum F_y=0#|F_f|\le\mu R
s=ut+\frac{at^2}2#v^2=u^2+2as
m_1u_1+m_2u_2=(m_1+m_2)v#\Delta p=F_{\mathrm{avg}}\Delta t
\sum F=ma#\sum F=\frac{dp}{dt}
W=Fs\cos\theta#P=Fv\cos\theta
\sigma^2=\frac{\sum x^2}{n}-\bar x^2#\bar x=\frac{\sum x}n
\binom nr=\frac{n!}{r!(n-r)!}#P(n,r)=\frac{n!}{(n-r)!}
P(A\mid B)=\frac{P(A\cap B)}{P(B)}#P(A\cup B)=P(A)+P(B)-P(A\cap B)
P(X=k)=\binom nk p^k(1-p)^{n-k}#E(X)=np;\mathrm{Var}(X)=np(1-p)
Z=\frac{X-\mu}{\sigma}#P(X\le x)=\Phi\left(\frac{x-\mu}{\sigma}\right)
P(X=k)=\frac{e^{-\lambda}\lambda^k}{k!}#E(X)=\mathrm{Var}(X)=\lambda
\mathrm{Var}(aX+bY)=a^2\sigma_X^2+b^2\sigma_Y^2#E(aX+bY)=aE(X)+bE(Y)
P(a\le X\le b)=\int_a^b f(x)\,dx#E(X)=\int_{-\infty}^\infty xf(x)\,dx
\mathrm{SE}=\frac{\sigma}{\sqrt n}#\bar x\pm z_{1-\frac{\alpha}2}\,\mathrm{SE}
z=\frac{\bar x-\mu_0}{\frac{\sigma}{\sqrt n}}#p=1-\Phi(z);H_1:\mu>\mu_0
`.trim().split("\n").map(x=>x.split("#"));
const lessonTex=String.raw`
L=0{,}02N
E=\frac{E_m}{1000}
\frac{100\cdot0{,}5}L
r=\sqrt{3^2+y^2}
s=2t+1{,}5t^2
t=\frac{x}{10};h=10t-5t^2
a=\frac F2
a=\frac{20-D}2
2u=5v
M=0{,}4F
3F_1=2F_2
\Delta p=\frac{\rho gh}{1000}\,\mathrm{kPa}
P_{\mathrm{in}}=\frac{80v}{0{,}8}
mgh=\frac{mv^2}2;v=\sqrt{20h}
\sigma=E\varepsilon=\frac{2000x}{1000}
U=\frac12\cdot100\left(\frac{x}{100}\right)^2
\lambda=\frac{12}f
s=4A
f'=\frac{500\cdot340}{340-u}
\lambda=\frac cf=\frac{30}x\,\mathrm{cm}
I=100\cos^2(4x^\circ)
2=\frac{n\lambda}2
\frac\lambda a=\frac2a
w=\frac{\lambda D}d=2D\,\mathrm{mm}
\theta=\arcsin\left(\frac n{24}\right)
Q=3t
P=VI=6I
R=\frac{\rho L}A=0{,}017L
V=12-0{,}5I
I=\frac V4+\frac V6
V=\frac{9R}{5+R}
A=6+N
Q=1{,}60N
v=r\omega=0{,}5\omega
a=\frac{v^2}5
F=1{,}62m
F=\frac{GMm}{r^2}=\frac8{r^2}
v=\sqrt{\frac{40}x}\,\mathrm{km\,s^{-1}}
\varphi=-\frac{GM}r=-\frac{40}x
T=\frac{40+t}2
T=t+273{,}15
Q=mL=334m
N=2nN_A;\frac N{10^{23}}=12{,}04n
p=\frac{nRT}V=\frac{2493}V
v=\sqrt{\frac{3\cdot1000p}{1{,}2}}
\Delta U=\frac{3nR\Delta T}2=24{,}93\Delta T
\Delta U=Q+W_{\mathrm{on}}=12-W_{\mathrm{by}}
a=-\omega^2x=-9x
K=\frac{k}2(A^2-x^2)=4-0{,}01x^2
r=\frac{f}{10};M=\frac1{\sqrt{(1-r^2)^2+(0{,}2r)^2}}
F=qE=3x\,\mathrm{mN}
E=\frac{60}{\frac{x}{100}}
F=\frac{kq^2}{r^2}=\frac{90}{x^2}
E=\frac{kQ}{r^2}=\frac{18}{r^2}
V=\frac{kQ}r=-\frac{18}r
Q=(3+5)V
U=\frac{CV^2}2=2V^2
V=12\exp\left(-\frac t5\right)
B=\sqrt{144+x^2}
F=BIL\sin\theta=0{,}2I
r=\frac{mv}{qB}=x\,\mathrm{cm}
B=\mu_0nI=1{,}257I\,\mathrm{mT}
\varepsilon=\frac{N|\Delta\Phi|}t=\frac6t
I_{\mathrm{rms}}=\frac{I_0}{\sqrt2}
\Delta V\approx\frac I{100C}=10x\,\mathrm{mV}
E=hf=6{,}63x
K=\max(0,E-2)
\lambda=\frac hp=\frac{0{,}663}x\,\mathrm{nm}
\lambda=\frac{hc}{\Delta E}=\frac{1240}x
E=\Delta mc^2=0{,}9315x
A=800\cdot2^{-\frac t4}
d=\frac{ct}2=0{,}77t\,\mathrm{mm}
100e^{-0{,}15x}
E=2\cdot511N
F=\frac L{4\pi r^2}=\frac{36}{r^2}
\lambda_{\max}=\frac{2900}x\,\mathrm{nm}
v=H_0d=70d
T=\frac t{10}
g=\frac{4\pi^2}k
`.trim().split("\n");
