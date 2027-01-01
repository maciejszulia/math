"""Physical constants for the cards of this poster, in SI units unless the name says otherwise.

Sources: Particle Data Group, https://pdg.lbl.gov/2026/reviews/rpp2026-rev-phys-constants.pdf and the
astrophysical constants and summary tables of the same edition.
"""
from math import pi

C = 299_792_458.0  # m/s, exact
H = 6.62607015e-34  # J s, exact
HBAR = H / (2 * pi)
E = 1.602176634e-19  # C, exact
G = 6.67430e-11  # m^3 kg^-1 s^-2
GEV = 1e9 * E  # J
M_SUN, R_SUN = 1.98841e30, 6.957e8  # kg, m
M_EARTH, R_EARTH = 5.97217e24, 6.3781e6  # kg, m, equatorial
M_E_MEV, M_P_MEV, M_N_MEV = 0.51099895, 938.272089, 939.565422
M_Z, M_W, M_H = 91.1879, 80.3692, 125.20  # GeV
G_FERMI = 1.1663788e-5  # GeV^-2
NEUTRON_LIFETIME = 878.4  # s, mean lifetime
