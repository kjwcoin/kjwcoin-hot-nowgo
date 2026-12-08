import {headers} from 'next/headers';
import FlavorHeader from '@/components/flavor-header';
import {siteConfig,variantForHost} from '@/lib/site-config';

const signupTerms=[
  ['가입 대상과 계정','나우고 스페이스·나우고 앱·HOT·RICH·SWEET 중 어느 곳에서든 일반회원으로 가입하면, 별도 회원가입 없이 같은 나우고 계정을 이용합니다. 서비스별 로그인 상태는 다를 수 있습니다. 일반회원 가입으로 점주 권한이 부여되지는 않으며, 점주 권한은 별도 사업자 및 매장 관리 권한 확인을 거쳐 부여됩니다.'],
  ['필수 동의','가입을 위해 서비스 이용약관과 개인정보 처리 안내에 동의해야 합니다. 필수 동의를 거부하면 회원 전용 저장·제보·점주 기능을 이용할 수 없지만, 공개 메뉴 탐색은 가입 없이 이용할 수 있습니다.'],
  ['가입 정보','회원 식별자, 가입 유형, 로그인 제공자 계정 식별정보, 동의 이력과 서비스 이용 이력을 계정 유지, 로그인, 제보·저장 기능 제공, 부정 이용 방지와 문의 대응에 사용합니다. 점주 가입 시 매장과 사업자 확인에 필요한 정보가 추가로 처리될 수 있습니다.'],
  ['선택 동의','이벤트·혜택 등 광고성 정보 수신 동의는 선택 사항입니다. 선택 동의를 하지 않아도 가입과 기본 기능 이용에는 제한이 없습니다.'],
  ['계정과 권한','타인의 계정이나 사업자 정보를 사용하거나 허위 정보로 가입할 수 없습니다. 점주 권한, 매장 소유권, 제보 신뢰성 확인이 필요한 경우 추가 확인을 요청할 수 있습니다.'],
  ['점주 유료 기능 안내','공개 지도와 메뉴를 탐색할 수 있습니다. 내 매장관리는 주식회사 나우고의 매장당 월 11,000원(VAT 포함) 통합 구독이 확인된 점주에게 제공됩니다. 나우고 스페이스·나우고 앱과 HOT·SWEET·RICH에서 같은 매장에 대해 별도 결제하지 않습니다. 구독 신청 전에 금액·주기·결제일 등 조건을 안내하고 별도 동의를 받습니다.'],
  ['탈퇴와 기록','회원 탈퇴는 NOWGO 계정 정책에 따라 처리합니다. 탈퇴 후에는 관계 법령상 보존 의무가 있는 기록이나 분쟁 대응에 필요한 기록만 해당 기간 동안 보관하고 나머지는 삭제합니다.'],
];

export default async function SignupTerms(){
  const theme=siteConfig(variantForHost((await headers()).get('host')));
  return <>
    <FlavorHeader/>
    <main className="terms-page">
      <h1>{theme.name} 가입약관</h1>
      <p>HOT·SWEET·RICH 공통 가입 기준</p>
      {signupTerms.map(([title,body],i)=><section key={title}><h2>{i+1}. {title}</h2><p>{body}</p></section>)}
      <section><h2>8. 관련 약관</h2><p><a href="/terms">서비스 이용약관 보기</a> · <a href="https://www.nowgo.space/legal/privacy">NOWGO 개인정보 처리방침 보기</a></p></section>
    </main>
  </>;
}
