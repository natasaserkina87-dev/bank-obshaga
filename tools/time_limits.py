"""Read the duration only from the exam instructions on the cover sheet."""
import re


def duration(cover):
    s = " ".join(cover.lower().split())[:1600]
    schedule = re.search(r"время начала время окончания.{0,80}?\d{2}\.\d{2}\.\d{4} (\d\d?)[.:](\d\d) (\d\d?)[.:](\d\d)", s)
    if schedule:
        h, m, end_h, end_m = map(int, schedule.groups())
        minutes = (end_h - h) * 60 + end_m - m
        if 30 <= minutes <= 360:
            return minutes
    estimates = set()
    for match in re.finditer(r"\b(?:(\d)\s*(?:астрономических )?(?:час(?:а|ов)?\b\.?|ч\.)\s*)?(?:(\d{1,3})\s*мин(?:ут[ыа]?)?\b)", s):
        before = s[max(0, match.start()-85):match.start()]
        if not re.search(r"(?:время|продолжительность|у вас есть|на выполнение|на решение|отводится|дается|даётся|выполнения).{0,55}$", before):
            continue
        if re.search(r"рекомендуем|перерыв|одного задания|каждого задания", before):
            continue
        mins = int(match[1] or 0) * 60 + int(match[2])
        if 30 <= mins <= 360:
            estimates.add(mins)
    # A time for a single round is not necessarily the total for this PDF.
    rounds = set(re.findall(r"\b(перв|втор|[12]|ii?)(?:ого|ой|ый)? тур", s))
    if len(rounds) > 1 and not re.search(r"в целом|общее время|двух туров|1 и 2 тура", s):
        return None
    if len(estimates) == 1:
        return estimates.pop()
