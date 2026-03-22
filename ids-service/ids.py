
from scapy.all import sniff, ARP, srp, Ether
import time

ip_mac_table = {}
attack_tracker = {}
alerts_history = []

TIME_WINDOW = 10
ATTACK_THRESHOLD = 3

def get_real_mac(ip):
    try:
        arp_request = ARP(pdst=ip)
        broadcast = Ether(dst="ff:ff:ff:ff:ff:ff")
        answered = srp(broadcast/arp_request, timeout=2, verbose=False)[0]
        if answered:
            return answered[0][1].hwsrc
    except:
        return None

def detect_arp_spoof(packet):
    if packet.haslayer(ARP) and packet[ARP].op == 2:
        ip = packet[ARP].psrc
        mac = packet[ARP].hwsrc
        now = time.time()

        if ip in ip_mac_table and ip_mac_table[ip] != mac:

            real_mac = get_real_mac(ip)

            if real_mac and real_mac != mac:
                attack_tracker.setdefault(ip, []).append(now)
                attack_tracker[ip] = [t for t in attack_tracker[ip] if now - t <= TIME_WINDOW]

                severity = "LOW"
                if len(attack_tracker[ip]) >= ATTACK_THRESHOLD:
                    severity = "HIGH"
                elif len(attack_tracker[ip]) == 2:
                    severity = "MEDIUM"

                alert = f"""
[ALERT] ARP Spoofing Detected
IP Address     : {ip}
Original MAC   : {ip_mac_table[ip]}
Fake MAC       : {mac}
Real MAC       : {real_mac}
Severity       : {severity}
Time           : {time.ctime(now)}
{'-'*50}
"""
                print(alert)
                
                alerts_history.append({
                    "ip": ip,
                    "original_mac": ip_mac_table[ip],
                    "fake_mac": mac,
                    "real_mac": real_mac,
                    "severity": severity,
                    "timestamp": now,
                    "time_str": time.ctime(now)
                })
                if len(alerts_history) > 100:
                    alerts_history.pop(0)

                with open("logs.txt", "a") as f:
                    f.write(alert)

        else:
            ip_mac_table[ip] = mac

def start_ids():
    print("Advanced ARP IDS Started...")
    sniff(store=False, prn=detect_arp_spoof)

if __name__ == "__main__":
    start_ids()
