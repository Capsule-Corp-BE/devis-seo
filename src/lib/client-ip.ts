/**
 * IP du visiteur, pour la limite de demandes.
 *
 * X-Forwarded-For se lit de droite à gauche : chaque proxy ajoute en fin de liste
 * l'adresse qui l'a contacté, tandis que tout ce qui précède a pu être écrit par
 * le client. On prend donc l'entrée posée par le plus lointain de nos proxys :
 * la `trustedHops`-ième en partant de la fin (1 = un seul reverse proxy).
 */
export function clientIp(headers: Headers, trustedHops = 1): string {
  const chain = (headers.get('x-forwarded-for') ?? '')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
  return chain.at(-trustedHops) ?? chain[0] ?? headers.get('x-real-ip')?.trim() ?? 'inconnue';
}
